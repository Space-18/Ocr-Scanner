$ErrorActionPreference = "Stop"

$ProtoDir = "proto"
$OutDir   = "src/transport/generated"

New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

python -m grpc_tools.protoc `
    -I $ProtoDir `
    --python_out=$OutDir `
    --grpc_python_out=$OutDir `
    "$ProtoDir/ocr.proto"

$grpcFile = "$OutDir/ocr_pb2_grpc.py"
(Get-Content $grpcFile) -replace '^import ocr_pb2', 'from . import ocr_pb2' |
    Set-Content $grpcFile -Encoding utf8

Write-Host "Proto generated -> $OutDir"
