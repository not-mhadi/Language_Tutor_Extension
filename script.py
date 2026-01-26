import csv
import json

pairs = []

with open('sentences.tsv', encoding='utf-8') as f:
    reader = csv.reader(f, delimiter='\t')
    for row in reader:
        if len(row) < 4:
            continue  # skip malformed rows
        german = row[1].strip()
        english = row[3].strip()
        pairs.append({'german': german, 'english': english})

with open('tatoeba_original_de_en.json', 'w', encoding='utf-8') as f:
    json.dump(pairs, f, ensure_ascii=False, indent=2)

print(f"Saved {len(pairs)} German-English sentence pairs to tatoeba_de_en.json")
