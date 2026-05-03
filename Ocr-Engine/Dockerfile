FROM python:3.11-slim AS proto-builder

WORKDIR /build

# --no-deps: grpcio-tools bundles protoc binary; no protobuf Python package needed for codegen
RUN pip install --no-cache-dir grpcio-tools==1.62.1 --no-deps

COPY proto/ proto/
RUN mkdir -p src/transport/generated \
    && python -m grpc_tools.protoc \
        -I proto \
        --python_out=src/transport/generated \
        --grpc_python_out=src/transport/generated \
        proto/ocr.proto \
    && sed -i 's/^import ocr_pb2/from . import ocr_pb2/' src/transport/generated/ocr_pb2_grpc.py


FROM python:3.11-slim AS deps-builder

WORKDIR /build

RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc g++ \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir --user -r requirements.txt


FROM python:3.11-slim AS runtime

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    libgl1 \
    libglib2.0-0 \
    libgomp1 \
    && rm -rf /var/lib/apt/lists/*

COPY --from=deps-builder /root/.local /root/.local
ENV PATH=/root/.local/bin:$PATH

COPY --from=proto-builder /build/src/transport/generated/ src/transport/generated/
COPY src/ src/

ENV PYTHONPATH=/app/src
ENV PYTHONUNBUFFERED=1
ENV OMP_NUM_THREADS=4
ENV PROTOCOL_BUFFERS_PYTHON_IMPLEMENTATION=python

EXPOSE 50051

HEALTHCHECK --interval=30s --timeout=10s --start-period=90s --retries=3 \
    CMD python -c "\
import grpc; \
ch = grpc.insecure_channel('localhost:50051'); \
grpc.channel_ready_future(ch).result(timeout=5)"

CMD ["python", "src/main.py"]
