# 只做打包，不在镜像里构建。
# dist 由 CI（或本地 `pnpm build`）产出，镜像只负责托管静态文件并反代后端。
# 相比旧的 node:22 + serve 方案：镜像从 ~180MB 降到 ~25MB，常驻内存从 ~50MB 降到 ~5MB。

FROM nginx:1.27-alpine

RUN rm -f /etc/nginx/conf.d/default.conf
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY dist/ /usr/share/nginx/html/

EXPOSE 80
