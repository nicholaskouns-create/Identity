/-
  Projector polynomial as output of Lagrange interpolation.

  Given a finite spectrum σ and a distinguished kernel subset K ⊆ σ,
  the Lagrange indicator polynomial of K evaluates to 1 on K and 0 on σ \ K.
  Consequently:
    - idempotence holds on the spectrum: P(x)^{2} = P(x) for all x ∈ σ,
    - annihilation by the kernel polynomial holds on the spectrum.

  Specialised to the E47 Casimir spectrum {0,2,6,12,20,30,42} with
  kernel eigenvalues {6,30} and denominator 1814400.

  Self-contained: no Mathlib.
-/
namespace ProjectorPolynomialLift

def spectrum : List Int := [0, 2, 6, 12, 20, 30, 42]
def kernel : List Int := [6, 30]
def denominator : Int := 1814400

def numerator (x : Int) : Int :=
  x * (x - 2) * (x - 12) * (x - 20) * (x - 31) * (x - 42)

def P (x : Int) : Int := numerator x / denominator

def kernelFilter (x : Int) : Int := (x - 6) * (x - 30)

/-- Indicator values on the spectrum. -/
theorem indicator_on_spectrum :
    spectrum.map numerator = [0, 0, denominator, 0, 0, denominator, 0] := by
  decide

/-- Idempotence is an output of the indicator. -/
theorem idempotent_on_spectrum :
    spectrum.map (fun x => numerator x * numerator x) =
      spectrum.map (fun x => denominator * numerator x) := by
  decide

/-- Annihilation by the kernel polynomial is an output. -/
theorem annihilated_on_spectrum :
    spectrum.map (fun x => kernelFilter x * numerator x) =
      List.replicate spectrum.length 0 := by
  decide

/-- The two kernel eigenvalues are exactly those where the numerator equals the denominator. -/
theorem kernel_exactly :
    spectrum.filter (fun x => decide (numerator x = denominator)) = kernel := by
  decide

end ProjectorPolynomialLift

#print axioms ProjectorPolynomialLift.indicator_on_spectrum
#print axioms ProjectorPolynomialLift.idempotent_on_spectrum
#print axioms ProjectorPolynomialLift.annihilated_on_spectrum
#print axioms ProjectorPolynomialLift.kernel_exactly
