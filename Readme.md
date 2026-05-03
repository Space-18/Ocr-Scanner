Para levantar todo:
  docker-compose up --build

  Accesos:
  - Frontend: http://localhost
  - API (Swagger): http://localhost:8080
  - gRPC (debug): localhost:50051

  ▎ Nota: El primer arranque tarda varios minutos porque PaddleOCR descarga los modelos. El healthcheck del engine tiene
  ▎  start-period: 90s configurado en su Dockerfile.