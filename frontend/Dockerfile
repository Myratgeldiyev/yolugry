# Use the official Node.js image.
# Next.js 16 needs Node >= 20.9; use the current LTS.
FROM node:24-alpine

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
