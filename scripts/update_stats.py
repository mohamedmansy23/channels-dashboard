import csv, json, os, urllib.request, urllib.parse, datetime

KEY = os.environ["YT_API_KEY"]
API = "https://www.googleapis.com/youtube/v3/"

def get(path, **params):
    params["key"] = KEY
    with urllib.request.urlopen(API + path + "?" + urllib.parse.urlencode(params), timeout=30) as r:
        return json.load(r)

with open("data.json", encoding="utf-8") as f:
    data = json.load(f)

today = (datetime.datetime.utcnow()+datetime.timedelta(hours=4)).strftime("%Y-%m-%d %H:%M")
for ch in data["channels"]:
    if ch["platform"] != "YouTube":
        continue
    res = get("channels", part="statistics,contentDetails", forHandle=ch["handle"])
    items = res.get("items", [])
    if not items:
        continue
    item = items[0]
    st = item["statistics"]
    if not st.get("hiddenSubscriberCount"):
        ch["subs"] = int(st["subscriberCount"])
    ch["views"] = int(st["viewCount"])
    ch["videos"] = int(st["videoCount"])
    ch["asof"] = today
    up = item["contentDetails"]["relatedPlaylists"]["uploads"]
    pl = get("playlistItems", part="contentDetails", playlistId=up, maxResults=50)
    ids = [i["contentDetails"]["videoId"] for i in pl.get("items", [])]
    vids = []
    if ids:
      for k in range(0, len(ids), 50):
        vr = get("videos", part="snippet,statistics", id=",".join(ids[k:k+50]))
        for v in vr.get("items", []):
            vids.append({
                "id": v["id"],
                "title": v["snippet"]["title"],
                "published": v["snippet"]["publishedAt"][:10],
                "views": int(v["statistics"].get("viewCount", 0)),
                "likes": int(v["statistics"]["likeCount"]) if "likeCount" in v["statistics"] else None,
                "comments": int(v["statistics"]["commentCount"]) if "commentCount" in v["statistics"] else None,
            })
    ch["recent"] = vids
    nowutc = datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%S+00:00")
    new_file = not os.path.exists("history.csv")
    with open("history.csv", "a", encoding="utf-8", newline="") as hf:
        hw = csv.writer(hf)
        if new_file:
            hw.writerow(["snapshot_time_utc","channel_id","platform","handle","video_id","title","published","views","likes","comments","source"])
        for v in vids:
            hw.writerow([nowutc, ch["id"], "YouTube", ch["handle"], v["id"], v["title"], v["published"], v["views"], v["likes"], v["comments"], "youtube-api"])
    ch["views"] = sum(v["views"] for v in vids)

data["updated"] = today
with open("data.json", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=1)
    f.write("\n")
