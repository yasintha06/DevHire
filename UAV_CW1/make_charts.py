"""
make_charts.py  —  Generates 3 publication-quality PNG charts for UAV CW1 deck
Palette matches the ivory / ink / rust academic PPTX theme.
Run:  python make_charts.py
"""

import os
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.gridspec as gridspec
import numpy as np

# ── Output directory (same folder as this script) ────────────────
CHARTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'charts')
os.makedirs(CHARTS, exist_ok=True)

# ── Palette ───────────────────────────────────────────────────────
INK  = '#1F2A38'
RUST = '#B4552D'
SAGE = '#6B7F59'
GRAY = '#8A94A0'
BG   = '#FAF7F0'
LINE = '#D8D2C4'

plt.rcParams.update({
    'font.family':       'serif',
    'font.serif':        ['Georgia', 'DejaVu Serif'],
    'axes.edgecolor':    LINE,
    'axes.labelcolor':   INK,
    'text.color':        INK,
    'xtick.color':       INK,
    'ytick.color':       INK,
    'xtick.labelsize':   8,
    'ytick.labelsize':   8,
    'axes.linewidth':    0.8,
    'figure.facecolor':  BG,
    'axes.facecolor':    BG,
    'savefig.facecolor': BG,
    'savefig.dpi':       200,
    'axes.spines.top':   False,
    'axes.spines.right': False,
})

np.random.seed(7)
FS    = 100          # sampling rate (Hz)
T_LEN = 2.0         # window length (s)
t     = np.arange(0, T_LEN, 1 / FS)
F_ROT = 12          # rotation frequency (Hz)

# ─────────────────────────────────────────────────────────────────
# CHART 1 — Time-domain: healthy vs mass imbalance
# ─────────────────────────────────────────────────────────────────
healthy = (
      0.35 * np.sin(2 * np.pi * F_ROT * t)
    + 0.10 * np.sin(2 * np.pi * 2 * F_ROT * t)
    + 0.05 * np.random.randn(len(t))
)
fault = (
      0.35 * np.sin(2 * np.pi * F_ROT * t)
    + 0.55 * np.sin(2 * np.pi * F_ROT * t + 0.9)
    + 0.18 * np.sin(2 * np.pi * 3 * F_ROT * t)
    + 0.09 * np.random.randn(len(t))
)

fig, axes = plt.subplots(2, 1, figsize=(7.6, 3.6), sharex=True)
fig.subplots_adjust(hspace=0.38)

axes[0].plot(t, healthy, color=SAGE, lw=1.2)
axes[0].set_ylabel('Accel (g)', fontsize=9)
axes[0].set_ylim(-1.35, 1.35)
axes[0].set_yticks([-1, 0, 1])
axes[0].set_title('Healthy — steady periodic vibration',
                  fontsize=10, loc='left', color=SAGE, fontweight='bold', pad=5)
axes[0].axhline(0, color=LINE, lw=0.6, zorder=0)

axes[1].plot(t, fault, color=RUST, lw=1.2)
axes[1].set_ylabel('Accel (g)', fontsize=9)
axes[1].set_xlabel('Time (s)', fontsize=9)
axes[1].set_ylim(-1.35, 1.35)
axes[1].set_yticks([-1, 0, 1])
axes[1].set_title('Mass imbalance — amplified 1× rotation harmonic',
                  fontsize=10, loc='left', color=RUST, fontweight='bold', pad=5)
axes[1].axhline(0, color=LINE, lw=0.6, zorder=0)

# Annotation on imbalance panel
axes[1].annotate(
    'peak-to-peak\n×2.4 larger',
    xy=(0.5, fault.max()), xytext=(0.72, 1.1),
    fontsize=8, color=RUST,
    arrowprops=dict(arrowstyle='->', color=RUST, lw=0.9)
)

out = os.path.join(CHARTS, 'timedomain.png')
plt.savefig(out, bbox_inches='tight')
plt.close()
print(f'  saved: {out}')

# ─────────────────────────────────────────────────────────────────
# CHART 2 — FFT spectrum comparison
# ─────────────────────────────────────────────────────────────────
def spectrum(x):
    win = x * np.hanning(len(x))
    X   = np.abs(np.fft.rfft(win))
    f   = np.fft.rfftfreq(len(x), 1 / FS)
    return f, X / X.max()

f1, H_spec = spectrum(healthy)
f2, F_spec = spectrum(fault)

fig, ax = plt.subplots(figsize=(7.6, 3.1))
ax.plot(f1, H_spec, color=SAGE, lw=1.5, label='Healthy', zorder=3)
ax.plot(f2, F_spec, color=RUST, lw=1.5, label='Mass imbalance', zorder=2)
ax.set_xlim(0, 50)
ax.set_ylim(0, 1.22)
ax.set_xlabel('Frequency (Hz)', fontsize=9)
ax.set_ylabel('Normalised amplitude', fontsize=9)
ax.set_title('FFT spectrum — fault energy concentrates at rotation harmonics',
             fontsize=10, loc='left', fontweight='bold')

# Vertical markers & annotations for 1× and 3× harmonics
for freq, label, dy in [
    (F_ROT,       'rotation freq\n(1×)',   0.82),
    (3 * F_ROT,   '3× harmonic\n(fault)',  0.50),
]:
    ax.axvline(freq, color=GRAY, ls=':', lw=0.9, zorder=1)
    ax.annotate(
        label,
        xy=(freq, dy), xytext=(freq + 3.5, dy + 0.13),
        fontsize=8.5, color=GRAY,
        arrowprops=dict(arrowstyle='->', color=GRAY, lw=0.8)
    )

ax.legend(fontsize=9, frameon=False, loc='upper right')
ax.fill_between(f2, 0, F_spec, alpha=0.07, color=RUST)
ax.fill_between(f1, 0, H_spec, alpha=0.07, color=SAGE)

out = os.path.join(CHARTS, 'fft.png')
plt.savefig(out, bbox_inches='tight')
plt.close()
print(f'  saved: {out}')

# ─────────────────────────────────────────────────────────────────
# CHART 3 — Cost comparison (log-scale horizontal bars)
# ─────────────────────────────────────────────────────────────────
systems = [
    'Industrial\nvibration monitor',
    'FPGA research\nsystem',
    'Cloud-based\nmonitoring',
    'This project\n(Arduino Nano)',
]
costs  = [8500, 400, 120, 13]
colors = [GRAY, GRAY, GRAY, RUST]

fig, ax = plt.subplots(figsize=(6.5, 3.1))
y_pos = np.arange(len(systems))

bars = ax.barh(y_pos, costs, color=colors, height=0.52, zorder=3)
ax.set_xscale('log')
ax.set_xlim(8, 40000)
ax.set_yticks(y_pos)
ax.set_yticklabels(systems, fontsize=9)
ax.set_xlabel('Approximate unit cost (£, log scale)', fontsize=9)
ax.set_title('Cost context — existing approaches vs this project',
             fontsize=10, loc='left', fontweight='bold')
ax.xaxis.grid(True, which='both', color=LINE, lw=0.5, zorder=0)
ax.set_axisbelow(True)

# Value labels
for b, c, col in zip(bars, costs, colors):
    label = f'£{c:,}'
    xpos  = c * 1.25
    ax.text(xpos, b.get_y() + b.get_height() / 2, label,
            va='center', fontsize=9.5, fontweight='bold',
            color=RUST if col == RUST else INK)

# Bracket showing ×650 cheaper
ax.annotate('', xy=(13, 3), xytext=(8500, 3),
            arrowprops=dict(arrowstyle='<->', color=RUST, lw=1.2))
ax.text(330, 3.28, '×654 cheaper', fontsize=8.5, color=RUST,
        ha='center', fontweight='bold')

out = os.path.join(CHARTS, 'cost.png')
plt.savefig(out, bbox_inches='tight')
plt.close()
print(f'  saved: {out}')

print('All charts generated.')
