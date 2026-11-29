"""Refresh media for the static site from published English Google Play listings."""
import json
import subprocess
from html.parser import HTMLParser
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import parse_qs, urlencode, urlsplit


class Listing(HTMLParser):
    def __init__(self):
        super().__init__()
        self.icon = ''
        self.screens = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        src = attrs.get('src', '')
        if tag != 'img' or not src.startswith('https://play-lh.googleusercontent.com/'):
            return
        base = src.partition('=')[0]
        if attrs.get('alt') == 'Icon image' and not self.icon:
            self.icon = base + '=s256'
        if attrs.get('alt') == 'Screenshot image':
            url = base + '=w1080'
            if url not in self.screens:
                self.screens.append(url)


def refresh():
    media = {}
    with TemporaryDirectory() as temp:
        for app in json.loads(Path('data/apps.json').read_text()):
            if not app.get('published'):
                continue
            if app.get('app_store_url'):
                app_id = urlsplit(app['app_store_url']).path.split('/id')[-1]
                raw = subprocess.check_output(['curl', '-fsSL', '--retry', '3',
                    'https://itunes.apple.com/lookup?' + urlencode(dict(id=app_id, country='tr', lang='en_us'))], text=True)
                results = json.loads(raw)['results']
                if not results:
                    continue
                entry = results[0]
                listing = Listing()
                listing.icon = entry.get('artworkUrl512', '')
                listing.screens = entry.get('screenshotUrls', [])
            elif app.get('play_store_url'):
                app_id = parse_qs(urlsplit(app['play_store_url']).query)['id'][0]
                query = urlencode(dict(id=app_id, hl='en-US', gl='US'))
                url = 'https://play.google.com/store/apps/details?' + query
                page = subprocess.run(['curl', '-sSL', '--retry', '3', '-w', '%{http_code}', url],
                                      capture_output=True, text=True, check=True).stdout
                if page[-3:] == '404':
                    continue
                if page[-3:] != '200':
                    raise RuntimeError('Store returned ' + page[-3:])
                listing = Listing()
                listing.feed(page[:-3])
            else:
                continue
            screens = []
            for index, src in enumerate(listing.screens):
                image = Path(temp) / f'{index}.jpg'
                subprocess.run(['curl', '-fsSL', '--retry', '2', src, '-o', str(image)], check=True)
                result = subprocess.check_output(['swift', 'scripts/image-language.swift', str(image)], text=True)
                if result.strip() == 'en':
                    screens.append(src)
            media[app['slug']] = dict(icon_url=listing.icon, screenshots=screens)
    Path('data/store-media.js').write_text('window.STORE_MEDIA = ' + json.dumps(media, indent=2) + ';\n')


if __name__ == '__main__':
    refresh()
