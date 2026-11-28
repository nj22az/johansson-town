# Stored quaternion hemisphere discontinuity — saved data only

The existing Action-only JSON was read without loading a model, importing product code, evaluating a curve, interpolating a quaternion or sampling a pose. The tiny producer calculates raw key dot/norm/distance metrics only and reads the three already-exported physical verification points. All input bytes remain unchanged.

At native frames157→158, **elbowR** raw WXYZ keys have dot **−0.9999781362268223** with norms **1.0000002858385084** and **1.0000002256359506**. Dividing the dot by their norm product gives **−0.9999776247637433**. The raw component distance is **1.9999893238221786**; after merely reversing the sign for an endpoint-distance metric, it is **0.006689581108425127**. This is a near-antipodal stored representation of neighboring endpoint orientations. ShoulderR and handR dots are positive, **0.9999933144552526** and **0.9999864539256635**.

The extracted keys, both handles and recorded curve flags are exactly the same in the old and new Action-only JSON. Thus the raw elbow hemisphere discontinuity is inherited in the preserved stored curves; the new dense grid exposes an intermediate physical failure without changing those keys.

The saved native verify rows contain lipWeight1 throughout this stencil. Rim-to-lip distances are **2.324521456 mm** at dense312/native157/time5.2, **456.766208142 mm** at dense313/native157.5/time5.21667, and **1.990200995 mm** at dense314/native158/time5.23333. These are actual retained native outputs, not newly synthesized poses. Their values are not rounded to zero or relabelled runtime contact passes.

The frozen generator's `set_game_local` assigns the quaternion basis and inserts its four scalar rotation channels directly. The export loop performs `scene.frame_set` before `game_local` and the `q.w<0` readout sign flip. That late readout canonicalization cannot prove continuity of the already-stored component FCurves between keys. The stored sign discontinuity supplies a concrete representation-level mechanism consistent with the observed isolated half-frame excursion. No Bezier calculation or intermediate raw quaternion was reconstructed here, and no repair is proposed or accepted.

`receipt.json` preserves both raw WXYZ pairs, full stored key/handle records, curve flags, every metric, exact input hashes and the three saved physical readouts. The original strict M266/Vcca projection result and physical HOLD remain separate from this source diagnosis.
