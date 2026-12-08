FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV WORKBENCH_HOST=0.0.0.0
ENV WORKBENCH_DATA=/data
ENV PORT=4317
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/dist-server ./dist-server
COPY --from=build /app/bin ./bin
COPY --from=build /app/package.json ./package.json
EXPOSE 4317
CMD ["node", "bin/me-workbench.mjs", "--no-open", "--host", "0.0.0.0", "--data", "/data", "--port", "4317"]
