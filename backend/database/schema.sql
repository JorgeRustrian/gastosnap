-- Base de datos de GastoSnap (MySQL 8.4)
-- Se ejecuta sola la primera vez que se levanta el contenedor de docker-compose.yml.
-- Tambien se puede correr a mano:  mysql -u root -p < database/schema.sql

CREATE DATABASE IF NOT EXISTS gastosnap
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE gastosnap;

-- Usuarios registrados desde la aplicacion
CREATE TABLE IF NOT EXISTS usuarios (
  id             BIGINT       NOT NULL AUTO_INCREMENT,
  nombre         VARCHAR(100) NOT NULL,
  correo         VARCHAR(150) NOT NULL,
  password       VARCHAR(255) NOT NULL,
  fecha_creacion DATETIME     NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_usuarios_correo (correo)
) ENGINE = InnoDB;

-- Gastos de cada usuario (relacion uno a muchos con usuarios).
-- La columna foto guarda el nombre del archivo del recibo dentro de la
-- carpeta uploads/recibos del servidor; es NULL si el gasto no tiene foto.
CREATE TABLE IF NOT EXISTS gastos (
  id             BIGINT        NOT NULL AUTO_INCREMENT,
  usuario_id     BIGINT        NOT NULL,
  descripcion    VARCHAR(50)   NOT NULL,
  monto          DECIMAL(10,2) NOT NULL,
  categoria      VARCHAR(20)   NOT NULL,
  fecha          DATE          NOT NULL,
  nota           VARCHAR(150)  NULL,
  foto           VARCHAR(60)   NULL,
  fecha_registro DATETIME      NOT NULL,
  PRIMARY KEY (id),
  KEY idx_gastos_usuario (usuario_id),
  CONSTRAINT fk_gastos_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
    ON DELETE CASCADE
) ENGINE = InnoDB;
