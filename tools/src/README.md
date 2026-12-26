# Как получены готовые файлы

Эти скрипты запускаются редко: результат уже лежит в `game/`. Рабочая папка у них — `/tmp/neva/`, туда кладут исходники.

| Что | Скрипты | Откуда исходники |
|---|---|---|
| Люди: `folk.webp`, `folk/` | `folk_export.py` → `folk_anim.py`, `folk_tex.py`, `folk_ao.py`, `folk_hand.py` → `folk_pack.py` (первые — в Blender) | [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox), MIT |
| Лица Солодникова, Оксимирона, Феничева и Яковлева: `folk/sol_*`, `oxy_*`, `fen_*`, `yak_*` | `folk_named.py`; форма головы — `game/js/sculpt.js` | роспись поверх Rocketbox, MIT; портреты только смотрели |
| Волосы и бороды прядями: `folk/hair.json` | `folk_hair.py`, вызывается из `folk_named.py`; нужны numpy, pillow, scipy | нарисованы заново |
| Скульптура Дома Зингера: `singer_data.js` | `singer_sculpt.mjs`, `singer_thin.py` | вылеплена по фотографиям |
| Медный всадник: `rider_data.js` | `rider_base.py` (кладётся как `/tmp/neva/bl/rider.py`) → `rider_sculpt.py`; `rider_rock.py` → `rider_rock_mesh.py -- 20000`; потом `rider_pack.py -- rider_data.js` (Blender, запускать из `/tmp/neva/bl/`) | конь — [Poly Haven](https://polyhaven.com), CC0; тело всадника — Rocketbox, MIT; буквы — EB Garamond, OFL; лицо, грива, хвост, плащ, венок, змея и камень вылеплены по фотографиям |
| Центр: `center_data.js` | `overture.py` → `center_houses.py`, `center_ground.py` | Overture Maps 2026-12-16.0, © участники OpenStreetMap, ODbL |
| Сквер у Исаакия: `isaac_data.js` | `isaac_ground.py`; скульптуры — `isaac_sculpt.mjs`, `isaac_thin.py` (Blender) | Overture Maps 2026-12-16.0; скульптуры вылеплены по фотографиям |
| Мост Белинского и Фонтанка: `fontanka_data.js` | `fontanka_data.py` | Overture Maps 2026-12-16.0 |
| Небо: `sky/` | `sky_hdr.py`, `sky_pack.py` | Poly Haven, CC0 |
| Листва: `leaf.webp` | `leaf_twig.py` → `leaf_atlas.py` → `leaf_dense.py` | Poly Haven, CC0 |
