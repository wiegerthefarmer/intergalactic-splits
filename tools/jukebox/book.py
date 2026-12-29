"""Every song in the jukebox, in the order of the strips."""
import songs, reggae, more, island, encore
order = songs.order + reggae.order + more.order + island.order + encore.order
def write(name): return getattr(next(m for m in (songs, reggae, more, island, encore) if hasattr(m, name)), name)()
