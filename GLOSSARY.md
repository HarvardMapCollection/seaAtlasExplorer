# Sea Atlas Explorer

A map-based exhibition of the georeferenced sea charts from the Harvard Map Collection's historical sea atlases.

## Language

**Exhibition**:
The explorer covering every Atlas at once.
_Avoid_: All atlases, main map

**Atlas View**:
The explorer narrowed to one or more chosen Atlases.
_Avoid_: Single-chart page, atlas page

**Atlas**:
One published volume of sea charts. A multi-volume work counts as one Atlas per volume (for example, Dudley Vol. 1 and Dudley Vol. 3).
_Avoid_: Collection (it survives only as a legacy data field name)

**Chart**:
A single georeferenced sea chart taken from an Atlas and shown on the map as an overlay. One atlas page can hold several Charts.
_Avoid_: Map (that means the modern base map), tile, sheet

**Base Map**:
The modern map underneath the Charts, which the visitor can switch between several providers.
_Avoid_: Background, layer

**Comprehensive List**:
The fixed list of every Chart in the active Atlases, grouped by Atlas and in atlas order.
_Avoid_: Big list, static list

**Current View**:
The list of Charts whose extent falls inside the visible map area. It changes as the visitor pans and zooms.
_Avoid_: Dynamic list

**Charts Displayed**:
The Charts the visitor has chosen to overlay on the Base Map, each with its own transparency.
_Avoid_: Selections, active tiles, starred
