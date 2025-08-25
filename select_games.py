import csv
import random
import json
import sys

# Increase CSV field size limit
csv.field_size_limit(sys.maxsize)

# Read CSV file and select 30 random games
selected_games = []

with open('/Users/项目/animateimageai.org/iframe-games-;links.csv', 'r', encoding='utf-8') as file:
    # Skip header
    csv_reader = csv.DictReader(file)
    all_games = list(csv_reader)
    
    # Randomly select 30 games
    selected_games = random.sample(all_games, 30)

# Save to JSON for easy access
with open('selected_games.json', 'w', encoding='utf-8') as f:
    json.dump(selected_games, f, indent=2, ensure_ascii=False)

# Print the selected games
print(f"Selected {len(selected_games)} games:")
for i, game in enumerate(selected_games):
    print(f"{i+1}. {game['title']} - {game['category']}")