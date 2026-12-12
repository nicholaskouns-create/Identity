import math,csv,json
def simulate(delay=.2,power=300.,ramp=150.,C=1000.,K=200.,loss=500.,energy=4.,dt=.01,duration=40.):
    x=0.;e=energy;rows=[(0.,60.,0.,e)];a=math.exp(-K*dt/C)
    for i in range(round(duration/dt)):
        t=i*dt;p=min(power,ramp*max(0,t+dt/2-delay),e*3600/dt);e=max(0,e-p*dt/3600)
        x=a*x+(1-a)*(loss-p)/K if K else x+dt*(loss-p)/C
        rows.append(((i+1)*dt,60-x,p,e))
    return rows
def fit(rows,loss=500.):
    aa=ab=bb=ay=by=0.
    for prev,cur in zip(rows,rows[1:]):
        dt=cur[0]-prev[0];a=prev[1]-cur[1];b=dt*(60-(prev[1]+cur[1])/2);y=dt*(loss-cur[2]);aa+=a*a;ab+=a*b;bb+=b*b;ay+=a*y;by+=b*y
    det=aa*bb-ab*ab
    return ((ay*bb-by*ab)/det,(by*aa-ay*ab)/det)
def metrics(rows):
    t,f,*_=min(rows,key=lambda r:r[1]);return dict(nadir=f,time_s=t,energy_delivered_MWh=rows[0][3]-rows[-1][3],final_Hz=rows[-1][1],fit_C_K=fit(rows))
if __name__=='__main__':
    fast=simulate();slow=simulate(delay=5);depleted=simulate(energy=.01);none=simulate(power=0);fine=simulate(delay=5,dt=.001)
    a,b=metrics(fast),metrics(slow)
    checks={'delay_worsens_nadir':a['nadir']>b['nadir'],'equilibrium':abs(a['final_Hz']-59)<.001 and abs(b['final_Hz']-59)<.001,'energy_cap':abs(depleted[-1][3])<1e-10 and min(r[3] for r in depleted)>=0,'no_storage_analytic':max(abs(r[1]-(60-2.5*(1-math.exp(-.2*r[0])))) for r in none)<1e-10,'refinement':abs(b['nadir']-metrics(fine)['nadir'])<1e-5,'parameter_recovery':all(abs(v-w)<.01 for v,w in zip(b['fit_C_K'],[1000,200]))}
    assert all(checks.values()),checks
    print(json.dumps(dict(fast=a,slow=b,delta_Hz=a['nadir']-b['nadir'],checks=checks,refined_slow=metrics(fine)),indent=2))
