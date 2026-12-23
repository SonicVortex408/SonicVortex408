"""Draw the last year of public GitHub contributions as assets/activity.svg."""
import json, os, sys, urllib.request

LEVELS = ["#1A2347", "#274B94", "#3D8BFF", "#8F9BF2", "#C0A6E8"]
QUERY = """query($login:String!){user(login:$login){contributionsCollection{
contributionCalendar{totalContributions weeks{contributionDays{date weekday contributionCount contributionLevel}}}}}}"""
RANK = {"NONE": 0, "FIRST_QUARTILE": 1, "SECOND_QUARTILE": 2, "THIRD_QUARTILE": 3, "FOURTH_QUARTILE": 4}


def fetch(login, token):
    req = urllib.request.Request(
        "https://api.github.com/graphql",
        json.dumps({"query": QUERY, "variables": {"login": login}}).encode(),
        {"Authorization": f"Bearer {token}", "User-Agent": "profile-activity"},
    )
    with urllib.request.urlopen(req, timeout=30) as res:
        body = json.load(res)
    if body.get("errors"):
        sys.exit(f"GitHub returned an error: {body['errors']}")
    return body["data"]["user"]["contributionsCollection"]["contributionCalendar"]


def draw(cal):
    cells = "".join(
        f'<rect x="{40 + i * 22.75:.1f}" y="{84 + d["weekday"] * 22.75:.1f}" width="18" height="18" rx="4" '
        f'fill="{LEVELS[RANK[d["contributionLevel"]]]}"/>'
        for i, week in enumerate(cal["weeks"]) for d in week["contributionDays"]
    )
    label = f'{cal["totalContributions"]:,} contributions in the last year'
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 270" role="img"><title>{label}</title>'
        f'<rect width="1280" height="270" rx="20" fill="#0B1230"/><text x="40" y="54" fill="#F2F4FA" '
        f'font-family="-apple-system,Segoe UI,Helvetica,Arial,sans-serif" font-size="26" font-weight="600">{label}</text>{cells}</svg>\n'
    )


if __name__ == "__main__":
    svg = draw(fetch(os.environ["LOGIN"], os.environ["GITHUB_TOKEN"]))
    with open("assets/activity.svg", "w") as f:
        f.write(svg)
