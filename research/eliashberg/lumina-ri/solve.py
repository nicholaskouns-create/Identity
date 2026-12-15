"""Finite-grid first crossed-skeleton Nambu calculation. Energies eV; T in kelvin.
Reference: Schrodi et al. PRB 102 024503 (2020), Eq.4. Not a material fit.
"""
import json, numpy as np
from numba import njit
from scipy.linalg import eig
from scipy.optimize import brentq
from pathlib import Path
KB=8.617333262e-5; EF=.40582; LAM=47/78; MU=.10
@njit(cache=True)
def crossed(g,h,V,ix,iy,iw,nk,nf,build=False):
    N=len(g); se=np.zeros(N,np.complex128); K=np.zeros((N,N),np.complex128)
    for i in range(N):
        for a in range(N):
            va=V[i,a]
            for c in range(N):
                w=iw[a]+iw[c]-iw[i]
                if w<0 or w>=nf: continue
                b=(((ix[a]+ix[c]-ix[i])%nk)*nk+(iy[a]+iy[c]-iy[i])%nk)*nf+w
                v=va*V[i,c]
                se[i]+=v*g[a]*g[b]*g[c]
                if build:
                    K[i,a]-=v*g[a]*h[a]*h[b]*h[c]
                    K[i,b]+=v*g[a]*g[b]*h[b]*h[c]
                    K[i,c]-=v*g[a]*g[b]*g[c]*h[c]
    return se,K
@njit(cache=True)
def full_offdiag(g,h,V,ix,iy,iw,nk,nf,phi):
    N=len(g); out=np.zeros(N,np.complex128)
    den=1-phi*phi*g*h; a11=g/den; a22=h/den; a12=g*h*phi/den
    for i in range(N):
        for a in range(N):
            for c in range(N):
                w=iw[a]+iw[c]-iw[i]
                if w<0 or w>=nf:continue
                b=(((ix[a]+ix[c]-ix[i])%nk)*nk+(iy[a]+iy[c]-iy[i])%nk)*nf+w
                out[i]+=V[i,a]*V[i,c]*(-a12[a]*a22[b]*a22[c]+a11[a]*a12[b]*a22[c]-a11[a]*a11[b]*a12[c]+a12[a]*a12[b]*a12[c])
    return out

def calibration(q0):
    n=128; k=2*np.pi*np.arange(n)/n; x,y=np.meshgrid(k,k,indexing='ij'); xi=EF-EF*(np.cos(x)+np.cos(y)); sig=.025
    delta=np.exp(-.5*(xi/sig)**2)/(np.sqrt(2*np.pi)*sig); dos=delta.mean()
    ac=np.fft.ifft2(abs(np.fft.fft2(delta))**2).real/n**2
    q=np.hypot(np.minimum(x,2*np.pi-x),np.minimum(y,2*np.pi-y)); form=np.exp(-2*q/q0) if q0 else np.ones_like(q)
    avg=(ac*form).sum()/ac.sum(); return dos,avg,LAM/(dos*avg)

def solve(T,E,q0,nk,nf,order,verify=False):
    ix,iy,iw=np.indices((nk,nk,nf)).reshape(3,-1); kx=2*np.pi*ix/nk; ky=2*np.pi*iy/nk
    xi=EF-EF*(np.cos(kx)+np.cos(ky)); omega=np.pi*KB*T*(2*(iw-nf//2)+1)
    dos,avg,v0=calibration(q0)
    dx=np.abs(ix[:,None]-ix); dy=np.abs(iy[:,None]-iy); q=2*np.pi/nk*np.hypot(np.minimum(dx,nk-dx),np.minimum(dy,nk-dy))
    form=np.exp(-2*q/q0) if q0 else np.ones_like(q)
    V=(KB*T/nk**2)*v0*form*E**2/(E**2+(omega[:,None]-omega)**2)
    cut=(abs(omega)<10*E).astype(float); VC=(KB*T/nk**2)*(MU/dos)*np.outer(cut,cut)
    se=np.zeros(len(xi),complex); cross=np.zeros_like(se)
    for step in range(150):
        g=1/(1j*omega-xi-se); h=-g.conj()
        cross=crossed(g,h,V,ix,iy,iw,nk,nf)[0] if order else np.zeros_like(se)
        new=V@g+cross
        err=np.max(abs(new-se)); se=.65*se+.35*new
        if err<2e-9:break
    else: return dict(T=T,E=E,q0=q0,nk=nk,nf=nf,order=order,converged=False,residual=float(err))
    g=1/(1j*omega-xi-se); h=-g.conj(); z=1-se.imag/omega
    sc,K2=crossed(g,h,V,ix,iy,iw,nk,nf,True) if order else (np.zeros_like(g),np.zeros((len(g),len(g)),complex))
    K1=-(V-VC)*(g*h)[None,:]; K=K1+K2
    perm=(((-ix)%nk)*nk+(-iy)%nk)*nf+(nf-1-iw); reps=np.where(np.arange(len(g))<perm)[0]; mates=perm[reps]
    B=(K[np.ix_(reps,reps)]+K[np.ix_(reps,mates)]+K[np.ix_(mates,reps)]+K[np.ix_(mates,mates)])/2
    ev,vec=eig(B.real); j=ev.real.argmax(); rho=ev[j]; phi=np.zeros(len(g)); phi[reps]=vec[:,j].real; phi[mates]=vec[:,j].real; phi/=np.linalg.norm(phi)
    row=dict(T=T,E=E,q0=q0,nk=nk,nf=nf,order=order,converged=True,iterations=step+1,residual=float(err),rho=float(rho.real),rho_imag=float(rho.imag),kernel_imag=float(np.max(abs(B.imag))),z_min=float(z.min()),z_max=float(z.max()),z_fs=float(np.average(z[iw==nf//2],weights=np.exp(-.5*(xi[iw==nf//2]/.08)**2))),cross_ratio=float(np.linalg.norm(sc)/np.linalg.norm(V@g)),pair_cross_ratio=float(np.linalg.norm(K2)/np.linalg.norm(K1)),dos=float(dos),form_average=float(avg),V0=float(v0))
    if verify and order:
        eps=1e-5; fd=(full_offdiag(g,h,V,ix,iy,iw,nk,nf,eps*phi)-full_offdiag(g,h,V,ix,iy,iw,nk,nf,-eps*phi))/(2*eps)
        row['jacobian_relative_error']=float(np.linalg.norm(fd-K2@phi)/max(np.linalg.norm(fd),1e-30)); assert row['jacobian_relative_error']<1e-6
    return row

def stiffness(T,Tpair):
    from scipy.integrate import quad
    d0=EF/(4*np.pi*(1+LAM))
    if T>=Tpair:return 0.
    d=1.764*KB*Tpair*np.tanh(1.74*np.sqrt(Tpair/T-1)); a=d/(KB*T)
    y=quad(lambda x: 2*np.exp(-np.hypot(x,a))/(1+np.exp(-np.hypot(x,a)))**2,0,60,epsabs=1e-10)[0]
    return float(d0*(1-y))

def main():
    rows=[]
    for nk,nf in [(4,12),(6,12)]:
        for E,q0 in ([(.15,0.),(.949,0.),(.15,2.),(.949,2.)] if nk==4 else [(.15,0.),(.949,0.)]):
            for order in (0,1):
                row=solve(310.,E,q0,nk,nf,order,verify=(nk==4 and nf==12)); rows.append(row); print(json.dumps(row),flush=True)
    row=solve(310.,.15,2.,6,12,0); rows.append(row); print(json.dumps(row),flush=True)
    stiff=[]
    for tp in [280.65,310.,350.,400.,500.,700.,1000.]:
        tb=brentq(lambda T:np.pi*stiffness(T,tp)/2-KB*T,1,min(tp,EF/(8*(1+LAM)*KB)))
        stiff.append(dict(Tpair=tp,TBKT=float(tb),D310=stiffness(310.,tp)))
    need=brentq(lambda tp:np.pi*stiffness(310.,tp)/2-KB*310.,310.001,3000)
    out=dict(parameters=dict(EF=EF,lambda_target=LAM,mu_star=MU,temperature=310),rows=rows,stiffness=stiff,required_pairing_temperature=float(need),stiffness_ceiling=EF/(8*(1+LAM)*KB))
    Path(__file__).with_name('results.json').write_text(json.dumps(out,indent=2)+'\n'); print('STIFFNESS',json.dumps(stiff), 'required',need,flush=True)
if __name__=='__main__':main()
