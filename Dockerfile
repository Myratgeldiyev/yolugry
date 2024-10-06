# Use the official Node.js image.
# Use node:18-alpine to have a smaller image.
FROM node:18-alpine

# Set the working directory inside the container.
WORKDIR /app

# Copy package.json and package-lock.json to install dependencies.
COPY package*.json ./

# Install dependencies
RUN npm i

# Copy the rest of the application code
COPY . .

# Build the application
RUN npm run build

# Expose port 3000 (Next.js default port)
EXPOSE 3000

# Start the Next.js application
CMD ["npm", "run", "start"]
