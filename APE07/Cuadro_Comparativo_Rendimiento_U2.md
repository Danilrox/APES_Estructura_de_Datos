# Cuadro comparativo de rendimiento (APE 07)

- Volumen: 200000 registros de 64 bytes
- Indice disperso: 2000 anclas (1 de cada 100)
- Lectura secuencial: bloques de 64 registros (4096 bytes)

| id | comp. secuencial | comp. indexada | lecturas secuencial | lecturas indexada | ms secuencial | ms indexada |
|---|---|---|---|---|---|---|
| 1 | 1 | 11 | 1 | 1 | 0.098 | 0.068 |
| 54321 | 54321 | 11 | 849 | 1 | 11.408 | 0.049 |
| 123456 | 123456 | 11 | 1929 | 1 | 21.709 | 0.041 |
| 199999 | 199999 | 11 | 3125 | 1 | 29.322 | 0.053 |
