#!/bin/bash
# Despliegue completo desde la terminal del AWS Learner Lab (ya trae AWS CLI con credenciales).
# Uso:  curl -sL https://raw.githubusercontent.com/doppelU/Evaluacion-1-DFSII/main/deploy/aws-cli.sh | bash
set -euo pipefail
export AWS_DEFAULT_REGION=us-east-1
BUCKET="circuito-dfsii-$(date +%s)"
RAW="https://raw.githubusercontent.com/doppelU/Evaluacion-1-DFSII/main/deploy"

# IP elástica
ALLOC=$(aws ec2 allocate-address --domain vpc --query AllocationId --output text)
EIP=$(aws ec2 describe-addresses --allocation-ids "$ALLOC" --query 'Addresses[0].PublicIp' --output text)

# Grupo de seguridad: HTTP 80 público y SSH 22. MySQL NO se abre.
SG=$(aws ec2 create-security-group --group-name "circuito-sg-$(date +%s)" --description "CIRCUITO API" --query GroupId --output text)
aws ec2 authorize-security-group-ingress --group-id "$SG" --protocol tcp --port 80 --cidr 0.0.0.0/0 >/dev/null
aws ec2 authorize-security-group-ingress --group-id "$SG" --protocol tcp --port 22 --cidr 0.0.0.0/0 >/dev/null

# Bucket S3 como sitio web estático (documento de error = index.html para las rutas de React)
aws s3api create-bucket --bucket "$BUCKET" >/dev/null
aws s3api put-public-access-block --bucket "$BUCKET" --public-access-block-configuration \
  BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=false,RestrictPublicBuckets=false
aws s3 website "s3://$BUCKET" --index-document index.html --error-document index.html
aws s3api put-bucket-policy --bucket "$BUCKET" --policy "{\"Version\":\"2012-10-17\",\"Statement\":[{\"Effect\":\"Allow\",\"Principal\":\"*\",\"Action\":\"s3:GetObject\",\"Resource\":\"arn:aws:s3:::$BUCKET/*\"}]}"

# EC2 t3.small · Amazon Linux 2023 · 20 GiB · rol LabInstanceProfile (permite subir a S3)
AMI=$(aws ec2 describe-images --owners amazon --filters "Name=name,Values=al2023-ami-2023*-kernel-*-x86_64" "Name=state,Values=available" \
  --query 'sort_by(Images,&CreationDate)[-1].ImageId' --output text)
curl -sL "$RAW/ec2-user-data.sh" | sed -e "s/__EIP__/$EIP/" -e "s/__BUCKET__/$BUCKET/" > /tmp/user-data.sh
ID=$(aws ec2 run-instances --image-id "$AMI" --instance-type t3.small --key-name vockey \
  --security-group-ids "$SG" --iam-instance-profile Name=LabInstanceProfile \
  --block-device-mappings 'DeviceName=/dev/xvda,Ebs={VolumeSize=20,VolumeType=gp3}' \
  --user-data file:///tmp/user-data.sh \
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=circuito-api}]' \
  --query 'Instances[0].InstanceId' --output text)
aws ec2 wait instance-running --instance-ids "$ID"
aws ec2 associate-address --instance-id "$ID" --allocation-id "$ALLOC" >/dev/null

echo
echo "Instancia:  $ID"
echo "Frontend:   http://$BUCKET.s3-website-us-east-1.amazonaws.com"
echo "API:        http://$EIP/api/productos"
echo "Swagger:    http://$EIP/swagger-ui.html"
echo "La EC2 tarda ~10-15 min en compilar y publicar. Progreso: ssh ec2-user@$EIP 'tail -f /var/log/cloud-init-output.log'"
