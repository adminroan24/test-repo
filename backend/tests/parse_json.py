import json
import sys

def get_project_id():
    data = json.load(sys.stdin)
    return str(data['id'])

if __name__ == "__main__":
    print(get_project_id())
