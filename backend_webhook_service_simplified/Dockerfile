FROM node:18

# Create app directory
WORKDIR /home/hostkey/product_for_sales/backend_webhook_service_simplified

# Install app dependencies
# A wildcard is used to ensure both package.json AND package-lock.json are copied
# where available (npm@5+)
COPY ../certs/YandexInternalRootCA.crt /etc/ssl/certs/YandexInternalRootCA.crt

COPY package*.json ./

RUN npm install
# If you are building your code for production
# RUN npm ci --omit=dev

# Bundle app source
COPY . .

CMD [ "npm", "run", "start" ]
#ENTRYPOINT ["/bin/sh", "-c", "['/bin/bash']"]
# CMD [ "/bin/bash", "-c", "echo 'Hello World'; /bin/bash" ]
