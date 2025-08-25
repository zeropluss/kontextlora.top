import csv
import random
import json
import sys

# Increase CSV field size limit
csv.field_size_limit(sys.maxsize)

# Read CSV file and parse games properly
selected_games = []
all_games = []

with open('/Users/项目/animateimageai.org/iframe-games-;links.csv', 'r', encoding='utf-8') as file:
    # Read header line
    header_line = file.readline().strip()
    # Parse column names - they seem to be quoted with single quotes
    columns = header_line.split(',')
    columns = [col.strip("'") for col in columns]
    
    # Read the rest of the file
    for line in file:
        # Parse each line manually due to irregular quoting
        parts = line.strip().split("','")
        if len(parts) >= len(columns):
            game_data = {}
            for i, col in enumerate(columns):
                if i < len(parts):
                    value = parts[i].strip("'")
                    game_data[col] = value
            
            # Only add if we have essential fields
            if 'title' in game_data and 'url' in game_data and 'category' in game_data:
                all_games.append(game_data)

# Randomly select 30 games
if len(all_games) >= 30:
    selected_games = random.sample(all_games, 30)
else:
    selected_games = all_games

# Save to JSON for easy access
with open('selected_games.json', 'w', encoding='utf-8') as f:
    json.dump(selected_games, f, indent=2, ensure_ascii=False)

# Print the selected games
print(f"Selected {len(selected_games)} games:")
for i, game in enumerate(selected_games):
    print(f"{i+1}. {game.get('title', 'Unknown')} - {game.get('category', 'Unknown')}")