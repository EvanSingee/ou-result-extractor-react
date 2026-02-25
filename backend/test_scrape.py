import requests
from bs4 import BeautifulSoup

url = "https://www.osmania.ac.in/res07/20251290.jsp"
headers = {"User-Agent": "Mozilla/5.0"}
data = {"htno": "100523733038", "mbstatus": "SEARCH"} # Just testing a sample roll number

# Some sites use POST, some use GET. First we try POST
res = requests.post(url, data=data, headers=headers)
soup = BeautifulSoup(res.text, "html.parser")

tables = soup.find_all("table")
print(f"Found {len(tables)} tables")
for i, t in enumerate(tables):
    rows = t.find_all("tr")
    print(f"\nTable {i} has {len(rows)} rows")
    for j, row in enumerate(rows[:5]): # print first 5 rows of each table
        print(f"  Row {j}: {[col.text.strip() for col in row.find_all(['th', 'td'])]}")
