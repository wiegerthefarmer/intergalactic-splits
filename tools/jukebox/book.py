"""Every song in the jukebox, in the order of the strips."""
import songs, reggae, more
order = songs.order + reggae.order + more.order
def write(name): return getattr(next(m for m in (songs, reggae, more) if hasattr(m, name)), name)()
