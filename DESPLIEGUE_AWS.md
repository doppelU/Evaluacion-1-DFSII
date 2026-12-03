# Despliegue en AWS (Learner Lab)

Arquitectura: **frontend estático en S3** → llama a la **API en EC2** (Docker: Spring Boot + MySQL) por la **IP elástica**.

```
Navegador ──► http://BUCKET.s3-website-us-east-1.amazonaws.com   (React, S3)
          └─► http://IP_ELASTICA/api                              (EC2: contenedor api :80 → 8080 ──► contenedor mysql)
```

## Opción rápida (automatizada)

En la terminal del Learner Lab (botón Start Lab → terminal de la izquierda):

```bash
curl -sL https://raw.githubusercontent.com/doppelU/Evaluacion-1-DFSII/main/deploy/aws-cli.sh | bash
```

Crea la IP elástica, el grupo de seguridad, el bucket S3 (sitio estático) y la EC2. La EC2 se configura sola con `deploy/ec2-user-data.sh` (Docker, backend + MySQL, compila el frontend y lo sube a S3). Abajo están los mismos pasos hechos a mano.

## 1. Learner Lab
AWS Academy → Learner Lab → **Start Lab** → esperar círculo verde → **AWS Details** → descargar `labsuser.pem` (PEM).
Windows: `icacls labsuser.pem /inheritance:r` y `icacls labsuser.pem /grant:r "$($env:USERNAME):(R)"`.

## 2. EC2
- Nombre `circuito-api`, **Amazon Linux 2023**, tipo **t3.small** (2 GB; t3.micro no alcanza para Spring + MySQL).
- Par de claves: `vockey`. Grupo de seguridad `circuito-sg`: **SSH 22** (Mi IP) y **HTTP 80** (0.0.0.0/0). *No* abrir 3306.
- Almacenamiento **20 GiB** gp3 → Lanzar.

## 3. IP elástica
EC2 → Direcciones IP elásticas → Asignar → Acciones → Asociar a `circuito-api`.

## 4. Docker en la EC2
```bash
ssh -i labsuser.pem ec2-user@IP_ELASTICA
sudo dnf update -y
sudo dnf install -y docker git
sudo systemctl enable --now docker
sudo usermod -aG docker ec2-user
sudo mkdir -p /usr/local/lib/docker/cli-plugins
sudo curl -SL https://github.com/docker/compose/releases/latest/download/docker-compose-linux-x86_64 -o /usr/local/lib/docker/cli-plugins/docker-compose
sudo chmod +x /usr/local/lib/docker/cli-plugins/docker-compose
# swap de 2 GB para que compilar con Maven no se caiga
sudo dd if=/dev/zero of=/swapfile bs=128M count=16 && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile swap swap defaults 0 0' | sudo tee -a /etc/fstab
exit   # volver a entrar para que tome el grupo docker
```

## 5. Backend + BD
```bash
git clone https://github.com/doppelU/Evaluacion-1-DFSII.git
cd Evaluacion-1-DFSII/backend
cp .env.prod.example .env.prod
nano .env.prod      # passwords, JWT_SECRET (openssl rand -base64 48) y CORS_ORIGINS = URL del sitio S3
chmod 600 .env.prod
docker build -t circuito-api .
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d
docker compose -f docker-compose.prod.yml logs -f api      # esperar "Started CircuitoApplication"
curl http://localhost/api/productos
```

## 6. Frontend en S3
En el PC:
```bash
# .env.production  →  VITE_API_URL=http://IP_ELASTICA/api
npm install
npm run build        # genera dist/
```
S3 → Crear bucket (us-east-1, **desmarcar** "Bloquear todo el acceso público") →
Propiedades → **Alojamiento de sitios web estáticos**: documento de índice `index.html` y **documento de error `index.html`** (para que funcionen las rutas de React al recargar) →
Permisos → Política del bucket:
```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": "*",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::NOMBRE-BUCKET/*"
  }]
}
```
Objetos → Cargar → arrastrar el **contenido** de `dist/` (index.html + assets/).

## 7. Probar
- Tienda: `http://NOMBRE-BUCKET.s3-website-us-east-1.amazonaws.com`
- API: `http://IP_ELASTICA/api/productos`
- Swagger: `http://IP_ELASTICA/swagger-ui.html`

## Actualizar después de cambios
```bash
cd ~/Evaluacion-1-DFSII && git pull
cd backend && docker build -t circuito-api . && docker compose -f docker-compose.prod.yml --env-file .env.prod up -d
```

## Al terminar el curso
Terminar la EC2 → liberar la IP elástica (sin máquina asociada sigue cobrando) → vaciar y eliminar el bucket.
