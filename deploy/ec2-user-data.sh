#!/bin/bash
# Script de arranque (user-data) de la EC2: instala Docker, levanta backend + MySQL
# y publica el frontend en S3. Los valores __EIP__ y __BUCKET__ se reemplazan al lanzar la instancia
# (ver deploy/aws-cli.sh). Log en /var/log/cloud-init-output.log
set -euxo pipefail
EIP="__EIP__"
BUCKET="__BUCKET__"
REPO="https://github.com/doppelU/Evaluacion-1-DFSII.git"

# 1. Docker + Compose + git + swap de 2 GB (para compilar con Maven sin quedarse sin RAM)
dnf update -y
dnf install -y docker git
systemctl enable --now docker
usermod -aG docker ec2-user
mkdir -p /usr/local/lib/docker/cli-plugins
curl -sSL https://github.com/docker/compose/releases/latest/download/docker-compose-linux-x86_64 -o /usr/local/lib/docker/cli-plugins/docker-compose
chmod +x /usr/local/lib/docker/cli-plugins/docker-compose
if [ ! -f /swapfile ]; then
  dd if=/dev/zero of=/swapfile bs=128M count=16
  chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  echo '/swapfile swap swap defaults 0 0' >> /etc/fstab
fi

# 2. Código
cd /home/ec2-user
[ -d app ] || git clone "$REPO" app
chown -R ec2-user:ec2-user app
cd app/backend

# 3. Secretos de producción (se generan aquí, nunca se suben a GitHub)
if [ ! -f .env.prod ]; then
  cat > .env.prod <<ENV
DB_NAME=circuito
DB_USER=circuito
DB_PASSWORD=$(openssl rand -hex 16)
MYSQL_ROOT_PASSWORD=$(openssl rand -hex 16)
JWT_SECRET=$(openssl rand -hex 32)
CORS_ORIGINS=http://${BUCKET}.s3-website-us-east-1.amazonaws.com
ADMIN_PASSWORD=admin123
DEMO_USER_PASSWORD=cliente123
SWAGGER_ENABLED=true
ENV
  chmod 600 .env.prod
  chown ec2-user:ec2-user .env.prod
fi

# 4. Backend + base de datos
# (docker build clásico: el "compose --build" de Amazon Linux exige un buildx más nuevo)
docker build -t circuito-api .
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d

# 5. Frontend: se compila con la IP del backend y se sube al bucket S3
cd /home/ec2-user/app
echo "VITE_API_URL=http://${EIP}/api" > .env.production
docker run --rm -v "$PWD":/app -w /app node:22-alpine sh -c "npm ci --no-audit --no-fund && npm run build"
aws s3 sync dist "s3://${BUCKET}" --delete
rm -rf dist node_modules
echo "DESPLIEGUE_OK http://${BUCKET}.s3-website-us-east-1.amazonaws.com  API http://${EIP}/api"
