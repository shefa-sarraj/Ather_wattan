# تشغيل الموقع على Railway: PHP 8.2 مع Apache، بنفس قواعد .htaccess
FROM php:8.2-apache
RUN docker-php-ext-install mysqli \
 && a2enmod rewrite expires headers \
 && sed -ri 's/AllowOverride None/AllowOverride All/' /etc/apache2/apache2.conf \
 && printf 'upload_max_filesize=6M\npost_max_size=8M\nexpose_php=Off\n' > /usr/local/etc/php/conf.d/site.ini
COPY . /var/www/html/
RUN rm -rf /var/www/html/database /var/www/html/tools /var/www/html/Dockerfile \
 && mkdir -p /var/www/html/uploads && chown -R www-data:www-data /var/www/html/uploads
# Railway بيعطي البورت بمتغير PORT
CMD sed -i "s/Listen 80$/Listen ${PORT:-80}/" /etc/apache2/ports.conf \
 && sed -i "s/:80>/:${PORT:-80}>/" /etc/apache2/sites-enabled/000-default.conf \
 && apache2-foreground
