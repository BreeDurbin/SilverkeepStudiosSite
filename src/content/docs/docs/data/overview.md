---
title: Data files overview
description: Where Project Silverkeep's game data lives, how it's loaded, and how modules and overrides fit in.
sidebar:
  label: Data files
  order: 2
---

Most of Project Silverkeep's rules and content are data, not code. Classes, creature types (races among them), feats, skills, creatures, factions and sounds are each defined in [TOML](https://toml.io/) files the game reads when it starts.

## Where data lives

| Folder | Contents |
|---|---|
| `Data/Base/Classes/` | Character classes |
| `Data/Base/CreatureTypes/` | Creature types: each one's race (if any), type and subtypes. Those marked `playable` are the races offered in character creation |
| `Data/Base/Feats/General/`, `Data/Base/Feats/Racial/`, `Data/Base/Feats/Class/` | Feats |
| `Data/Base/Skills/` | Skills |
| `Data/Base/Creatures/` | Creature templates |
| `Data/Base/Factions/` | Factions |
| `Data/Base/Sounds/` | Named sounds, music and ambience |
| `Data/Modules/<id>/module.toml` | Modules (campaigns) |

Each file holds one definition, identified by its `id`. Sound files are the exception: one file can hold many `[[sound]]` entries.

## How files are read

- **Missing keys fall back to defaults.** Every format lists its defaults in the [data format reference](../../reference/data/).
- **Unknown keys are ignored**, so a typo in a key name won't stop the game loading, but it won't do anything either.
- **A file without an id is skipped.** Some formats log a warning for values they can't use, such as an unknown faction stance, and fall back to a default.

## Schemas

Each format is described by a [TOML Schema](https://tomlschema.org/spec/) file, linked from its reference page. The schemas document the formats; the game doesn't check files against them yet.

## Modules and overrides

A module is a self-contained set of content, such as a campaign, described by `Data/Modules/<id>/module.toml`. Modules you make in the toolset are in `Documents/Silverkeep/Modules/`, and replace an installed module with the same id.

The game reads its data in layers: `Data/Base/`, then `Data/Override/`, then the module being played, each with the same folders inside. A definition in a higher layer replaces the whole definition with the same id below it, so you can change one without touching the originals.
