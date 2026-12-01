/* ---------- Kosmologie (flaches ΛCDM, H0=67,7, Ωm=0,31) ---------- */
const cosmo=z=>{const N=2000,h=z/N;let dc=0,lt=0;for(let i=0;i<=N;i++){const zz=i*h,E=Math.sqrt(.31*(1+zz)**3+.69),w=i==0||i==N?1:i%2?4:2;dc+=w/E;lt+=w/((1+zz)*E)}return{dc:dc*h/3*14.44e9,lt:lt*h/3*14.44e9}};

