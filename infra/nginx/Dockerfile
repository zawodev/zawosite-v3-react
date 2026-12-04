ARG NGINX_VERSION=1.30.8

# nginx.org ships no Brotli package, so the module is built against the exact nginx release
FROM nginx:${NGINX_VERSION}-alpine3.24 AS brotli
ARG NGINX_VERSION
# checked against nginx.org's PGP signature of the release
ARG NGINX_SHA256=f867314ada32e717b949930859656c48a72dc6657aec598db58af2f98a40e1c1
ARG NGX_BROTLI_COMMIT=53e0fb55f250f48fe80c0ddbf6c0f7103cdbaae1
ARG NGX_BROTLI_SHA256=27a4352dae4ba4922f9f013f3f0d02359aceeef2701872efa42849c3ba05457a
# the brotli release that NGX_BROTLI_COMMIT pins as its submodule
ARG BROTLI_VERSION=1.2.1
ARG BROTLI_SHA256=98d35d11a78dc453aebb7d10c3748f3f73ff78c8267c0dc697b8631f67bf7e8f
RUN apk add --no-cache build-base cmake pcre2-dev zlib-dev openssl-dev linux-headers
WORKDIR /build
RUN wget -qO ngx_brotli.tar.gz "https://github.com/google/ngx_brotli/archive/${NGX_BROTLI_COMMIT}.tar.gz" \
    && echo "${NGX_BROTLI_SHA256}  ngx_brotli.tar.gz" | sha256sum -c - \
    && mkdir ngx_brotli && tar -xzf ngx_brotli.tar.gz -C ngx_brotli --strip-components=1
RUN wget -qO brotli.tar.gz "https://github.com/google/brotli/archive/refs/tags/v${BROTLI_VERSION}.tar.gz" \
    && echo "${BROTLI_SHA256}  brotli.tar.gz" | sha256sum -c - \
    && tar -xzf brotli.tar.gz -C ngx_brotli/deps/brotli --strip-components=1
# ngx_brotli links a static libbrotli from deps/brotli/out
RUN cmake -S ngx_brotli/deps/brotli -B ngx_brotli/deps/brotli/out \
        -DCMAKE_BUILD_TYPE=Release -DBUILD_SHARED_LIBS=OFF -DCMAKE_POSITION_INDEPENDENT_CODE=ON \
    && cmake --build ngx_brotli/deps/brotli/out --target brotlienc
RUN wget -qO nginx.tar.gz "https://nginx.org/download/nginx-${NGINX_VERSION}.tar.gz" \
    && echo "${NGINX_SHA256}  nginx.tar.gz" | sha256sum -c - \
    && tar -xzf nginx.tar.gz \
    && cd "nginx-${NGINX_VERSION}" \
    && ./configure --with-compat --add-dynamic-module=../ngx_brotli \
    && make modules

FROM nginx:${NGINX_VERSION}-alpine3.24
ARG NGINX_VERSION
COPY --from=brotli /build/nginx-${NGINX_VERSION}/objs/ngx_http_brotli_*.so /usr/lib/nginx/modules/
# the stock default.conf also claims localhost
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/nginx.conf
COPY templates/ /etc/nginx/templates/
