OPENQASM 3.0;
include "stdgates.inc";
// Four-qubit collective-radius Strang dynamics. This is not the full Skyrme field.
// Gaussian benchmark state preparation is in validate_manton_ruback.py.
// This standalone circuit evolves the default |0000> initial state.
gate qft4 q0, q1, q2, q3 {
  h q3;
  cp(1.5707963267948966) q3, q2;
  cp(0.78539816339744828) q3, q1;
  cp(0.39269908169872414) q3, q0;
  h q2;
  cp(1.5707963267948966) q2, q1;
  cp(0.78539816339744828) q2, q0;
  h q1;
  cp(1.5707963267948966) q1, q0;
  h q0;
  swap q0, q3;
  swap q1, q2;
}
gate iqft4 q0, q1, q2, q3 {
  swap q1, q2;
  swap q0, q3;
  h q0;
  cp(-1.5707963267948966) q1, q0;
  h q1;
  cp(-1.5707963267948966) q2, q1;
  cp(-0.78539816339744828) q2, q0;
  h q2;
  cp(-1.5707963267948966) q3, q2;
  cp(-0.78539816339744828) q3, q1;
  cp(-0.39269908169872414) q3, q0;
  h q3;
}
gate half_potential q0, q1, q2, q3 {
  x q0;
  x q1;
  x q2;
  x q3;
  ctrl(3) @ p(-0.028480919793534423) q0, q1, q2, q3; // |0000>
  x q3;
  x q2;
  x q1;
  x q0;
  x q1;
  x q2;
  x q3;
  ctrl(3) @ p(-0.019651957315064479) q0, q1, q2, q3; // |0001>
  x q3;
  x q2;
  x q1;
  x q0;
  x q2;
  x q3;
  ctrl(3) @ p(-0.013171707351982913) q0, q1, q2, q3; // |0010>
  x q3;
  x q2;
  x q0;
  x q2;
  x q3;
  ctrl(3) @ p(-0.0084525600952702947) q0, q1, q2, q3; // |0011>
  x q3;
  x q2;
  x q0;
  x q1;
  x q3;
  ctrl(3) @ p(-0.0050665972957773427) q0, q1, q2, q3; // |0100>
  x q3;
  x q1;
  x q0;
  x q1;
  x q3;
  ctrl(3) @ p(-0.0027067899090548395) q0, q1, q2, q3; // |0101>
  x q3;
  x q1;
  x q0;
  x q3;
  ctrl(3) @ p(-0.0011591576140141738) q0, q1, q2, q3; // |0110>
  x q3;
  x q0;
  x q3;
  ctrl(3) @ p(-0.00028336571330537798) q0, q1, q2, q3; // |0111>
  x q3;
  x q0;
  x q1;
  x q2;
  ctrl(3) @ p(0.0000000000000000) q0, q1, q2, q3; // |1000>
  x q2;
  x q1;
  x q0;
  x q1;
  x q2;
  ctrl(3) @ p(-0.00028336571330537798) q0, q1, q2, q3; // |1001>
  x q2;
  x q1;
  x q0;
  x q2;
  ctrl(3) @ p(-0.0011591576140141738) q0, q1, q2, q3; // |1010>
  x q2;
  x q0;
  x q2;
  ctrl(3) @ p(-0.0027067899090548395) q0, q1, q2, q3; // |1011>
  x q2;
  x q0;
  x q1;
  ctrl(3) @ p(-0.0050665972957773409) q0, q1, q2, q3; // |1100>
  x q1;
  x q0;
  x q1;
  ctrl(3) @ p(-0.0084525600952702947) q0, q1, q2, q3; // |1101>
  x q1;
  x q0;
  ctrl(3) @ p(-0.013171707351982920) q0, q1, q2, q3; // |1110>
  x q0;
  ctrl(3) @ p(-0.019651957315064479) q0, q1, q2, q3; // |1111>
}
gate full_kinetic q0, q1, q2, q3 {
  x q0;
  x q1;
  x q2;
  x q3;
  ctrl(3) @ p(0.0000000000000000) q0, q1, q2, q3; // |0000>
  x q3;
  x q2;
  x q1;
  x q0;
  x q1;
  x q2;
  x q3;
  ctrl(3) @ p(-0.00031716861453630514) q0, q1, q2, q3; // |0001>
  x q3;
  x q2;
  x q1;
  x q0;
  x q2;
  x q3;
  ctrl(3) @ p(-0.0012203884117227186) q0, q1, q2, q3; // |0010>
  x q3;
  x q2;
  x q0;
  x q2;
  x q3;
  ctrl(3) @ p(-0.0025721523651454589) q0, q1, q2, q3; // |0011>
  x q3;
  x q2;
  x q0;
  x q1;
  x q3;
  ctrl(3) @ p(-0.0041666666666666657) q0, q1, q2, q3; // |0100>
  x q3;
  x q1;
  x q0;
  x q1;
  x q3;
  ctrl(3) @ p(-0.0057611809681878739) q0, q1, q2, q3; // |0101>
  x q3;
  x q1;
  x q0;
  x q3;
  ctrl(3) @ p(-0.0071129449216106146) q0, q1, q2, q3; // |0110>
  x q3;
  x q0;
  x q3;
  ctrl(3) @ p(-0.0080161647187970281) q0, q1, q2, q3; // |0111>
  x q3;
  x q0;
  x q1;
  x q2;
  ctrl(3) @ p(-0.0083333333333333332) q0, q1, q2, q3; // |1000>
  x q2;
  x q1;
  x q0;
  x q1;
  x q2;
  ctrl(3) @ p(-0.0080161647187970281) q0, q1, q2, q3; // |1001>
  x q2;
  x q1;
  x q0;
  x q2;
  ctrl(3) @ p(-0.0071129449216106146) q0, q1, q2, q3; // |1010>
  x q2;
  x q0;
  x q2;
  ctrl(3) @ p(-0.0057611809681878774) q0, q1, q2, q3; // |1011>
  x q2;
  x q0;
  x q1;
  ctrl(3) @ p(-0.0041666666666666675) q0, q1, q2, q3; // |1100>
  x q1;
  x q0;
  x q1;
  ctrl(3) @ p(-0.0025721523651454589) q0, q1, q2, q3; // |1101>
  x q1;
  x q0;
  ctrl(3) @ p(-0.0012203884117227193) q0, q1, q2, q3; // |1110>
  x q0;
  ctrl(3) @ p(-0.00031716861453630628) q0, q1, q2, q3; // |1111>
}
gate strang_step q0, q1, q2, q3 {
  half_potential q0, q1, q2, q3;
  qft4 q0, q1, q2, q3;
  full_kinetic q0, q1, q2, q3;
  iqft4 q0, q1, q2, q3;
  half_potential q0, q1, q2, q3;
}
qubit[4] q;
for int i in [0:159] {
  strang_step q[0], q[1], q[2], q[3];
}
