FROM php:8.2-apache
RUN docker-php-ext-install pdo pdo_mysql
RUN printf "PassEnv MYSQLHOST MYSQLPORT MYSQLDATABASE MYSQLUSER MYSQLPASSWORD\n" > /etc/apache2/conf-enabled/railway-env.conf
COPY . /var/www/html/
EXPOSE 80