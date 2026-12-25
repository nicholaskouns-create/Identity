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
(* Weights of Ψ : a on ker K ; w₁…w₅ on A = 16·{729,784,1225,2025,11664}. *)
Definition wt0 w1 w2 w3 w4 w5 := w1+w2+w3+w4+w5.
Definition N1 w1 w2 w3 w4 w5 := 729*w1+784*w2+1225*w3+2025*w4+11664*w5.
Definition N2 w1 w2 w3 w4 w5 := 729^2*w1+784^2*w2+1225^2*w3+2025^2*w4+11664^2*w5.
(* c N₂ − N₁² = Σ_{i<j} wᵢwⱼ(λᵢ−λⱼ)² ≥ 0 *)
Theorem variance : forall w1 w2 w3 w4 w5, 0<=w1 -> 0<=w2 -> 0<=w3 -> 0<=w4 -> 0<=w5 ->
  (N1 w1 w2 w3 w4 w5)^2 <= wt0 w1 w2 w3 w4 w5 * N2 w1 w2 w3 w4 w5.
Proof. intros w1 w2 w3 w4 w5 H1 H2 H3 H4 H5.
  assert (E : wt0 w1 w2 w3 w4 w5 * N2 w1 w2 w3 w4 w5 - (N1 w1 w2 w3 w4 w5)^2 =
    55^2*(w1*w2)+496^2*(w1*w3)+1296^2*(w1*w4)+10935^2*(w1*w5)+441^2*(w2*w3)+1241^2*(w2*w4)+10880^2*(w2*w5)
    +800^2*(w3*w4)+10439^2*(w3*w5)+9639^2*(w4*w5)) by (unfold wt0, N1, N2; ring).
  pose proof (Z.mul_nonneg_nonneg _ _ H1 H2); pose proof (Z.mul_nonneg_nonneg _ _ H1 H3);
  pose proof (Z.mul_nonneg_nonneg _ _ H1 H4); pose proof (Z.mul_nonneg_nonneg _ _ H1 H5);
  pose proof (Z.mul_nonneg_nonneg _ _ H2 H3); pose proof (Z.mul_nonneg_nonneg _ _ H2 H4);
  pose proof (Z.mul_nonneg_nonneg _ _ H2 H5); pose proof (Z.mul_nonneg_nonneg _ _ H3 H4);
  pose proof (Z.mul_nonneg_nonneg _ _ H3 H5); pose proof (Z.mul_nonneg_nonneg _ _ H4 H5); lia. Qed.
(* b³g₀₀/(16ε⋆)² = a n₁² − (b² n₂ − 2b n₁² + c n₁²),  b = a+c *)
Theorem identity : forall a c n1 n2, c*(a*n1^2 - ((a+c)^2*n2 - 2*(a+c)*n1^2 + c*n1^2))
  = -((a+c)^2*(c*n2-n1^2) + n1^2*(a*(a-c))). Proof. intros; ring. Qed.
(* ∀Ψ :  ½ < p < 1  ⇒  g₀₀ < 0 *)
Theorem every_state : forall a w1 w2 w3 w4 w5, 0<=w1 -> 0<=w2 -> 0<=w3 -> 0<=w4 -> 0<=w5 ->
  let c := wt0 w1 w2 w3 w4 w5 in let n1 := N1 w1 w2 w3 w4 w5 in let n2 := N2 w1 w2 w3 w4 w5 in
  0 < c < a -> a*n1^2 - ((a+c)^2*n2 - 2*(a+c)*n1^2 + c*n1^2) < 0.
Proof. intros a w1 w2 w3 w4 w5 H1 H2 H3 H4 H5 c n1 n2 [Hc Ha].
  pose proof (variance w1 w2 w3 w4 w5 H1 H2 H3 H4 H5) as V. fold c n1 n2 in V.
  assert (P : 0 < n1) by (unfold n1, N1; unfold c, wt0 in Hc; lia).
  pose proof (identity a c n1 n2) as I. clearbody c n1 n2.
  assert (0 <= (a+c)^2*(c*n2-n1^2)) by (apply Z.mul_nonneg_nonneg; [apply Z.pow_nonneg; lia|lia]).
  assert (0 < n1^2*(a*(a-c))) by (apply Z.mul_pos_pos; [apply Z.pow_pos_nonneg; lia|apply Z.mul_pos_pos; lia]).
  apply Z.nle_gt; intro N. pose proof (Z.mul_nonneg_nonneg _ _ (Z.lt_le_incl _ _ Hc) N). lia. Qed.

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
Print Assumptions null. Print Assumptions variance. Print Assumptions identity. Print Assumptions every_state. Print Assumptions growth. Print Assumptions attractor.
Print Assumptions never. Print Assumptions orbit. Print Assumptions S2. Print Assumptions S4.
Print Assumptions ratio. Print Assumptions half. Print Assumptions coeff. Print Assumptions log_survives.
