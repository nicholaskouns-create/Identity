(* E₄₇ · Signature and Spectral Mass.  Coq standard library. *)
From Coq Require Import ZArith List Lia Bool Znumtheory.
Import ListNotations. Open Scope Z_scope.

(* §1  H = V₂⊗V₂⊗V₂ :  E eₖ = k eₖ₋₁,  F eₖ = (4−k) eₖ₊₁,  h eₖ = (2−k) eₖ *)
Definition St := (Z*Z*Z)%type.
Definition r5 := [0;1;2;3;4].
Definition states : list St := flat_map (fun a => flat_map (fun b => map (fun c => (a,b,c)) r5) r5) r5.
Definition ix := [0;1;2].
Definition get (s:St) i := let '(a,b,c) := s in if i =? 0 then a else if i =? 1 then b else c.
Definition put (s:St) i k : St := let '(a,b,c) := s in if i =? 0 then (k,b,c) else if i =? 1 then (a,k,c) else (a,b,k).
Definition eqs (s t:St) := let '(a,b,c) := s in let '(x,y,z) := t in (a =? x) && (b =? y) && (c =? z).
Definition sumZ := fold_right Z.add 0.
Definition h (s:St) := let '(a,b,c) := s in 6-(a+b+c).
Definition eE t s := sumZ (map (fun i => if (0 <? get s i) && eqs t (put s i (get s i - 1)) then get s i else 0) ix).
Definition eF t s := sumZ (map (fun i => if (get s i <? 4) && eqs t (put s i (get s i + 1)) then 4 - get s i else 0) ix).
Definition M := list (list Z).
Definition mat (f:St->St->Z) : M := map (fun t => map (fun s => f t s) states) states.
Fixpoint axpy k (x y:list Z) := match x,y with a::x, b::y => (k*a+b)::axpy k x y | _,_ => y end.
Definition zero := map (fun _:St => 0) states.
Fixpoint comb (r:list Z) (b:M) := match r,b with k::r, v::b => if k =? 0 then comb r b else axpy k v (comb r b) | _,_ => zero end.
Definition mul (a b:M) : M := map (fun r => comb r b) a.
Fixpoint zw {A B C} (f:A->B->C) x y := match x,y with a::x,b::y => f a b :: zw f x y | _,_ => [] end.
Definition add := zw (zw Z.add). Definition sub := zw (zw Z.sub).
Definition smul k : M -> M := map (map (Z.mul k)).
Definition diag f := mat (fun t s => if eqs t s then f s else 0).
Definition isZ (a:M) := forallb (forallb (Z.eqb 0)) a.
Fixpoint trn n (a:M) := match a with r::a => nth n r 0 + trn (S n) a | [] => 0 end.
Definition tr := trn 0.
Definition EE := mat eE. Definition FF := mat eF. Definition Id := diag (fun _ => 1).
(* C = h(h+1) + F E *)
Definition Cas := add (diag (fun s => h s*(h s+1))) (mul FF EE).
Definition sh (C:M) c := sub C (smul c Id).
Definition prod (C:M) cs := fold_right (fun c m => mul (sh C c) m) Id cs.
Definition spec := [0;2;6;12;20;30;42].
Definition oth c := filter (fun x => negb (x =? c)) spec.
Definition den c := fold_right (fun x a => (c-x)*a) 1 (oth c).
Definition D := 43545600.
Definition Q (C:M) := sub (smul 25 (prod C (oth 6))) (prod C (oth 30)).

Theorem dim_H : length states = 125%nat. Proof. vm_compute; reflexivity. Qed.
Theorem su2 : isZ (sub (sub (mul EE FF) (mul FF EE)) (diag (fun s => 2*h s))) = true. Proof. vm_compute; reflexivity. Qed.
Theorem casimir_EF : (let C := Cas in isZ (sub (mul C EE) (mul EE C)) && isZ (sub (mul C FF) (mul FF C))) = true. Proof. vm_compute; reflexivity. Qed.
Theorem spectrum : (let C := Cas in isZ (prod C spec)) = true. Proof. vm_compute; reflexivity. Qed.
Theorem dims : (let C := Cas in map (fun c => tr (prod C (oth c))) spec) = zw Z.mul [1;9;25;28;27;22;13] (map den spec). Proof. vm_compute; reflexivity. Qed.
Theorem projector : (let C := Cas in let q := Q C in
  isZ (sub (mul q q) (smul D q)) && isZ (mul (sh C 6) (mul (sh C 30) q)) && (tr q =? 47*D)) = true. Proof. vm_compute; reflexivity. Qed.

(* §2 *)
Definition d := [1;9;25;28;27;22;13].
Definition dot x y := sumZ (zw Z.mul x y).
Definition m := map (fun c => ((c-6)*(c-30))^2) spec.
Theorem moments : dot d spec = 18*125 /\ dot d (map (fun c => (c-18)^2) spec) = 12^2*125. Proof. split; reflexivity. Qed.
Theorem masses : m = [32400;12544;0;11664;19600;0;186624]. Proof. reflexivity. Qed.
Theorem rate : forallb (fun x => (x =? 0) || (17*Z.abs(99144-x) <=? 15*99144)) m = true
  /\ 17*(99144-11664) = 15*99144 /\ 17*(186624-99144) = 15*99144. Proof. repeat split; reflexivity. Qed.
Theorem optimal : forall a q, 0<q -> 17*(q-11664*a) < 15*q -> 17*(186624*a-q) < 15*q -> False. Proof. intros; lia. Qed.

(* §3 *)
Theorem g00 : forall k p s, p+s=1 -> (2*k*p*s)^2*(s-p) = (4*p*s)*(k^2*(p*s*(1-2*p))).
Proof. intros k p s H; replace s with (1-p) by lia; ring. Qed.
Theorem lorentz : forall a b, 0<a<b -> (a*(b-a)*(b-2*a) < 0 <-> b < 2*a).
Proof. intros a b H; assert (0 < a*(b-a)) by (apply Z.mul_pos_pos; lia); split; intro; nia. Qed.
Theorem null : forall a b, 0<a<b -> (a*(b-a)*(b-2*a) = 0 <-> b = 2*a).
Proof. intros a b H; assert (0 < a*(b-a)) by (apply Z.mul_pos_pos; lia); split; intro; nia. Qed.
Theorem universal : forall c b, 0<c -> 400*c <= b -> 256*c*(b-c) < (b-16*c)^2.
Proof. intros c b Hc H; assert (0 <= (b-400*c)*b) by (apply Z.mul_nonneg_nonneg; lia);
  assert (0 <= (b-400*c)*c) by (apply Z.mul_nonneg_nonneg; lia); assert (0 < c*c) by (apply Z.mul_pos_pos; lia);
  replace ((b-16*c)^2) with (256*c*(b-c) + ((b-400*c)*b + 112*((b-400*c)*c) + 45312*(c*c))) by ring; lia. Qed.

(* §4  p/(1−p) ↦ (289/225)·p/(1−p) *)
Lemma growth : forall n, 0<=n -> 225^n*(225+64*n) <= 225*289^n.
Proof. apply natlike_ind; [reflexivity|]. intros n Hn IH. rewrite !Z.pow_succ_r by lia.
  assert (0 < 225^n) by (apply Z.pow_pos_nonneg; lia). nia. Qed.
Theorem attractor : forall a c N, 0<a -> 0<=c -> 0<=N -> exists n0, 0<=n0 /\ forall n, n0<=n -> N*c*225^n < a*289^n.
Proof. intros a c N Ha Hc HN. exists (225*(N*c)). assert (0 <= N*c) by (apply Z.mul_nonneg_nonneg; lia). split; [lia|]. intros n Hn.
  pose proof (growth n ltac:(lia)) as G. assert (P:0 < 225^n) by (apply Z.pow_pos_nonneg; lia).
  assert (P':0 < 289^n) by (apply Z.pow_pos_nonneg; lia).
  assert (225^n*(225*(N*c)) < 225^n*(225+64*n)) by (apply Z.mul_lt_mono_pos_l; lia).
  assert (N*c*225^n < 289^n) by lia. nia. Qed.
Theorem never : forall c n, 0<c -> 0<=n -> 0 < c*225^n. Proof. intros; apply Z.mul_pos_pos; [lia|apply Z.pow_pos_nonneg; lia]. Qed.
Theorem orbit : 2*(47*289^2) < 47*289^2+78*225^2 /\ 47*289^3+78*225^3 < 2*(47*289^3). Proof. split; reflexivity. Qed.

(* §5 *)
Theorem S2 : dot d m = 3427200. Proof. reflexivity. Qed.
Theorem S4 : dot d (map (fun x => x^2) m) = 469418342400. Proof. reflexivity. Qed.
Theorem ratio : 469418342400*3641400 = 145529*3427200^2 /\ Z.gcd 145529 3641400 = 1. Proof. split; reflexivity. Qed.
Theorem half : 469418342400*7282800 = 145529*(2*3427200^2). Proof. reflexivity. Qed.
Theorem coeff : 192^2 = 64*32*18 /\ 18*469418342400*202300 = 145529*3427200^2. Proof. split; reflexivity. Qed.
Theorem log_survives : forall s4 s2 L L', s4<>0 -> s2<>0 -> L<>0 -> L'<>0 ->
  (s4*L*(s2*L')^2 = s4*L'*(s2*L)^2 <-> L = L').
Proof. intros s4 s2 L L' H4 H2 HL HL'; split; [intro H|intros ->; reflexivity].
  assert (E:(s4*(s2*s2)*(L*L'))*(L'-L) = 0) by (transitivity (s4*L*(s2*L')^2 - s4*L'*(s2*L)^2); [ring|lia]).
  apply Z.mul_eq_0 in E; destruct E as [E|E]; [|lia].
  repeat (apply Z.mul_eq_0 in E; destruct E as [E|E]); try contradiction.
  all: apply Z.mul_eq_0 in E; destruct E; contradiction. Qed.

Print Assumptions dim_H. Print Assumptions su2. Print Assumptions casimir_EF. Print Assumptions spectrum.
Print Assumptions dims. Print Assumptions projector. Print Assumptions moments. Print Assumptions masses.
Print Assumptions rate. Print Assumptions optimal. Print Assumptions g00. Print Assumptions lorentz.
Print Assumptions null. Print Assumptions universal. Print Assumptions growth. Print Assumptions attractor.
Print Assumptions never. Print Assumptions orbit. Print Assumptions S2. Print Assumptions S4.
Print Assumptions ratio. Print Assumptions half. Print Assumptions coeff. Print Assumptions log_survives.
