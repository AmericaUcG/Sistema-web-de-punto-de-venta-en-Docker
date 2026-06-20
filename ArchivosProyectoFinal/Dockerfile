# Usa una imagen base oficial de PHP con Apache
FROM php:7.4-apache

# Instala las extensiones necesarias para PHP (como MySQLi)
RUN apt-get update && apt-get install -y libpng-dev libjpeg-dev libfreetype6-dev \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install gd mysqli pdo pdo_mysql

# Habilitar mod_rewrite de Apache para soporte de URLs amigables
RUN a2enmod rewrite

# Copia tu código al contenedor en el directorio correcto
COPY . /var/www/html/

# Exponer el puerto 80 para acceder a la aplicación
EXPOSE 80

# Configura el comando para iniciar Apache en primer plano
CMD ["apache2-foreground"]
