"""Refresh the pub boards independently, keeping cached data on failure."""
import json
from datetime import date
from pathlib import Path
from urllib.request import Request, urlopen
from xml.etree import ElementTree

from bs4 import BeautifulSoup

DATA = Path("_data/clubs.json")


def fetch(url):
    request = Request(url, headers={"User-Agent": "FredCookPub/1.0 (+https://fredcook.co.uk)"})
    with urlopen(request, timeout=20) as response:
        return response.read()


def film(data):
    entries = []
    for item in ElementTree.fromstring(data).findall("./channel/item"):
        watched = item.findtext("{*}watchedDate")
        title = item.findtext("{*}filmTitle")
        if watched and title:
            entries.append((date.fromisoformat(watched), title, item.findtext("{*}filmYear")))
    # Feed order breaks ties for multiple watches on the same day.
    _, title, year = max(entries, key=lambda entry: entry[0])
    return {"title": title.strip(), "detail": year or ""}


def book(data):
    page = BeautifulSoup(data, "html.parser", from_encoding="utf-8")
    card = page.select_one(".book-title-author-and-series")
    if not card:
        raise ValueError("No current book found")
    title = card.select_one('h3 a[href^="/books/"]')
    author = card.select_one('a[href^="/authors/"]')
    if not title or not author:
        raise ValueError("Missing book title or author")
    return {"title": title.get_text(strip=True), "detail": author.get_text(strip=True)}


def main():
    clubs = json.loads(DATA.read_text(encoding="utf-8")) if DATA.exists() else {}
    sources = {
        "book": ("https://app.thestorygraph.com/currently-reading/fuverdred", book),
        "film": ("https://letterboxd.com/fuverdred/rss/", film),
    }
    for key, (url, parse) in sources.items():
        try:
            result = parse(fetch(url))
            if not result["title"]:
                raise ValueError("Empty title")
            clubs[key] = result
        except Exception as error:
            print(f"::warning::Keeping previous {key} entry ({error})")
    DATA.parent.mkdir(exist_ok=True)
    DATA.write_text(json.dumps(clubs, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
