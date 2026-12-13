# Shiosaki civil coordination — R01

For the fictional Johansson World level, not for construction. The civil
model shares the gameplay datum: local metres, +X east, +Z inland, +Y up.
The CAD plan plots X and Z as east and north. World point [-318, 0, -280]
is CAD [0, 0]. Mean sea surface datum = -0.56 m.

- **SH-C-01**: mainland general arrangement and airport peninsula.
- **SH-C-02**: harbour, street and town plan.
- **SH-C-03**: tunnel portals, track alignment and clear section.
- **SH-E-01**: electrical single-line, with game evidence and status.
- **SH-P-01**: fish landing washdown and retained effluent P&ID. This is a
  coordination proposal, not a pressure, pipe-sizing or discharge design.
  Where there is only modelled evidence of a fixture, the sheet identifies
  it as such; no unmodelled controls or process equipment are simulated.

The railway's two covered approaches carry the coach behind a true arch
and round an inland curve before removal. Rail fixtures do not overlap
public station or school routes. The main hospital and police station
share Airport Road, with separate public porches and vehicle entrances.
Minato's one-room ER and single-cell police office remain local services.
No inpatient or main police interior is implied by the exterior desks.

## Rebuilding the editable CAD

With Python packages `ezdxf` and `reportlab` installed:
```sh
node tools/cad/shiosaki-survey.mjs /tmp/shiosaki-survey.json tools/cad/shiosaki-alignment.json
python tools/cad/draw-shiosaki.py /tmp/shiosaki-survey.json /tmp/shiosaki-drawings
```
Contours are intersected from the rendered town terrain triangles, not
estimated from the camera. The regional setting goes beyond the plot.
The road model preserves playable circulation; envelopes are representative,
not a real cadastral survey. The launch route is plotted as a separate layer.
