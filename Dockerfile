# Use Node.js 20 LTS
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Build the application
RUN npm run build:prod

# Expose port
EXPOSE $PORT

# Set production environment
ENV NODE_ENV=production

# Start the server
CMD ["npm", "start"]
