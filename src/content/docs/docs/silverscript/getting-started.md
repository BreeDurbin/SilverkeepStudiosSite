---
title: Getting started with Silverscript
description: Where AngelScript scripts live, how creatures run them, and how they reach the game through the Silverscript API.
sidebar:
  label: Silverscript basics
  order: 1
---

Project Silverkeep's scripts are written in [AngelScript](https://www.angelcode.com/angelscript/), an open-source scripting language by Andreas Jönsson. It's statically typed with C++-like syntax, so if you've written C++, C# or Java it will look familiar. The [AngelScript manual](https://www.angelcode.com/angelscript/sdk/docs/manual/doc_script.html) covers the language itself.

**Silverscript** is Project Silverkeep's scripting API for AngelScript: the game objects, types and functions your scripts call. This page covers how scripts are attached to the game and how they use that API.

## Where scripts live

Scripts are `.as` files in the `Scripts/` folder of a data layer: `Data/Base/Scripts/` for the shipped ones, or a module's own `Scripts/` folder. Each file is compiled on first use and cached.

## Attaching scripts to creatures

A creature template (a TOML file in `Data/Base/Creatures/`) names the scripts to run on its events in a `[script_hooks]` table. Paths start at the layer's `Scripts/` folder, with no leading slash:

```toml
[script_hooks]
on_heartbeat = "Scripts/Guard_OnHeartbeat.as"
```

Each hook calls a function with a fixed name and signature in its file. The heartbeat hook calls:

```cpp
void OnHeartbeat(FHeartbeatEvent Event)
```

`Event` holds everything the event has to tell. `Event.Creature` is the creature the script runs for.

These hooks are called in the current build:

| Hook | Function | When it runs |
|---|---|---|
| `on_spawn` | `void OnSpawn(FSpawnEvent Event)` | Once, when the creature is made (not when a save is loaded) |
| `on_heartbeat` | `void OnHeartbeat(FHeartbeatEvent Event)` | At the start of every round (6 seconds), in or out of combat |
| `on_perception` | `void OnPerception(FPerceptionEvent Event)` | When the creature starts or stops seeing or hearing another, hears a noise, or is told of a creature by a shout |
| `on_ability_used_at` | `void OnAbilityUsedAt(FAbilityUsedAtEvent Event)` | When a spell or other ability affects the creature |
| `on_damaged` | `void OnDamaged(FDamagedEvent Event)` | When the creature takes damage, a killing blow included |
| `on_dying` | `void OnDying(FDyingEvent Event)` | When a creature that can be dying falls to Dying, and each round it's still Dying |
| `on_death` | `void OnDeath(FDeathEvent Event)` | When the creature dies |
| `on_looted` | `void OnLooted(FCorpseLootedEvent Event)` | When a creature takes something from this one's corpse |

Modules, areas, items and placeables have hooks too. The [events reference](../../reference/silverscript/events/) lists them all.

:::note
The creature format also lists `on_physical_attacked` and `on_dialogue` (see the [creature data format](../../reference/data/creature/)), but the current build doesn't call them yet.
:::

## Reaching the game

Scripts don't touch the game's internals. They call global functions grouped into namespaces, one per area of the game:

| Namespace | What it covers |
|---|---|
| `Entities::` | What everything in the world has: its name, kind, tag and position |
| `Creatures::` | Spawning creatures, their creature type and look, resurrection and rest |
| `Health::`, `Stats::`, `Conditions::` | Hit points and damage, ability scores and other numbers, states such as Dying |
| `Inventory::`, `Equipment::`, `Items::` | What creatures carry and wear, and items wherever they are |
| `Actions::` | Queuing actions, and rolls that resolve at once: saves, skill checks, touch attacks |
| `Effects::`, `Modifiers::` | Timed effects such as a spell's, effects that answer a hit, and bonuses to a creature's numbers |
| `Variables::` | Variables that scripts keep between runs |
| `Scripts::` | Delayed calls: running a function later |
| `Log::` | Writing to the game log |
| `Factions::` | Factions, standing, Fame and Infamy |

Calls look like `Health::GetHealth(Event.Creature)` or `Log::Info("Hello")`. The [Silverscript API reference](../../reference/silverscript/) lists every namespace and function.

## A first script

This heartbeat script counts heartbeats in a variable stored on the creature, and logs a line every tenth one:

```cpp
void OnHeartbeat(FHeartbeatEvent Event)
{
    FEntityId Self = Event.Creature;
    int Beats = Variables::GetLocalInt(Self, "beats") + 1;
    Variables::SetLocalInt(Self, "beats", Beats);

    if (Beats % 10 == 0)
    {
        Log::Info(Entities::GetName(Self) + " is still keeping watch.");
    }
}
```

Save it as `Scripts/Guard_OnHeartbeat.as` in your module and point a creature's `on_heartbeat` at it.
