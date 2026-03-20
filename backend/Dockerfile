# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install ALL dependencies (để build code)
RUN npm install

# Copy source code
COPY . .

# Generate Prisma Client & Build TypeScript
RUN npx prisma generate
RUN npm run build

# BƯỚC QUAN TRỌNG: Xóa toàn bộ devDependencies để giảm dung lượng
RUN npm prune --omit=dev

# Stage 2: Production
FROM node:20-alpine AS runner

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma/
COPY --from=builder /app/prisma.config.ts ./

# Copy code đã compile
COPY --from=builder /app/dist ./dist

# Copy node_modules (lúc này chỉ còn production packages và Prisma Client)
COPY --from=builder /app/node_modules ./node_modules

# Mở cổng 4000 [cite: 15]
EXPOSE 4000

ENV PORT=4000

# Chạy server [cite: 16]
CMD ["node", "dist/server.js"]