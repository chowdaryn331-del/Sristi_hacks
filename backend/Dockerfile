# Use Node.js LTS (Alpine for smaller footprint)
FROM node:18-alpine

# Set working directory
WORKDIR /usr/src/app

# Copy package files
COPY package*.json ./

# Install production dependencies
RUN npm install --only=production

# Copy application source
COPY . .

# Expose the backend port
EXPOSE 5001

# Start the server
CMD ["npm", "start"]
