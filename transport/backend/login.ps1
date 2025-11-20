 = Invoke-RestMethod -Uri 'http://127.0.0.1:8000/api/admin/login' -Method Post -Body '{"email":"admin@transport.test","password":"password"}' -ContentType 'application/json'; 
