
database :  findinproject


CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255),
  email VARCHAR(255) UNIQUE,
  google_id VARCHAR(255)
);



google login link 
http://localhost:3000/auth/google/callback