from ddgs import DDGS

def run_researcher(queries: list[str]) -> tuple[str, list[dict]]:
    all_snippets = []
    sources = []
    seen_urls = set()

    with DDGS() as ddgs:
        for query in queries:
            try:
                results = list(ddgs.text(query, max_results=3))
                for r in results:
                    url = r.get("href", "")
                    title = r.get("title", "Source")
                    body = r.get("body", "")
                    if url and url not in seen_urls:
                        seen_urls.add(url)
                        sources.append({"title": title, "url": url})
                        all_snippets.append(f"Title: {title}\nURL: {url}\nSummary: {body}\n")
            except Exception:
                continue

    combined_notes = "\n---\n".join(all_snippets)
    return combined_notes, sources