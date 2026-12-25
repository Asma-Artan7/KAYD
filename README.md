# KAYD (SQL Server + Vercel)

1. Samee SQL Server internet-ka laga gaari karo (tusaale Azure SQL Database). Localhost Vercel kama shaqeeyo.
   Firewall-ka database-ka oggolow Vercel (IP-yadiisu way is beddelaan).
2. Nuqul ka samee `.env.example` una bixi `.env`, buuxi.
3. `npm install` kadib `npm run seed` (abuuraya tables iyo xogta).
4. Tijaabi: `npm start` → http://localhost:5000
5. GitHub geli, Vercel ku import garee (Root Directory: KAYD folder-ka, Framework: Other),
   ku dar isla environment variables-ka, kadib Deploy.
6. Hubi: `/api/health` waa inuu soo celiyaa {"ok":true}.

Xaddid: PDF iyo cover wadarta waa inay ka yar yihiin ~4 MB (xadka Vercel).
Koontooyinka tijaabada: admin@kayd.com / Admin@12345 (ama ADMIN_PASSWORD), reader@kayd.com / Reader@12345.
