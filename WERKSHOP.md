# WERKSHOP: ways to show scattershot work (2026-12-24)

Test page: `site/werkshop/` (/werkshop/, noindex, not linked from the site). `/werk/` keeps its layout.
One list of pieces (`pieces.js`) feeds every layout, so a new piece is one line.

## Built
| Layout | Idea | Good for | Weak spot |
|---|---|---|---|
| **Filter** `#filter` | Muuri-style grid with real physics. Matching pieces grow into the grid, the rest fall in a heap. Click = the card grows to its own size and knocks the others away. Drag, throw, swap. Sort by colour, brightness, movement, length (measured from the clips). Drop = everything falls. | The mess becomes the point; still filters | Names only show on an open card |
| **Slats** `#slats` | Every piece on one screen as a thin strip; strips near the cursor open | Seeing all of it with no scrolling | Wide pieces get cropped |
| **Head** `#head` | The home face is the screen: one piece plays on it, the next plays behind | One piece at a time, tied to the home page | Hides how much there is |

Pick (Claude): **Filter as the Werk page, Head as the way in from home.** Same face, then the pile.

Feel settings: `SET` at the top of filter.js, slats.js, head.js. Card sizes: `grow` in pieces.js.

## Not built
1. **Chain**: each piece links to the next by one shared thing (same colour, same shape, both hands). One endless path, no categories.
2. **Zoom wall**: everything on one huge flat wall. Zoom out = texture, zoom in = the piece. Position = date or colour.
3. **Two at once**: always two random pieces side by side, click the one you want more of, the loser is replaced.
4. **Timeline by loop length**: all clips start together and drift apart; 2.5 s ones flicker beside 12 s ones.
5. **Contact sheet**: all frames of every clip as one giant grid of stills; hover plays from that frame.
6. **Body sort**: heads, hands, animals, food, letters, machines. Needs Steve to tag the pieces.
7. **Depth stack**: pieces stacked front to back, scroll to fly through (the home face's depth trick).

## Still missing from the layouts
F 2k22 (Vimeo refuses the download), Therman Merman (no clip found). "Bowlcut strut" is in once, not twice.
