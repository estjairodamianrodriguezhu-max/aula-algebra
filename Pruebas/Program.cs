using Aula;
var casos = new[]{
("2x1+x2+2x3+x4=5;4x1+3x2+7x3+3x4=8;-8x1-x2-x3-3x4=4;6x1+x2+2x3-x4=1","-5/2,37,-12,-3"),
("2x+y+z+w+v=16;2x-y=0;z-x=2;w+y=6;v-w=1","1,2,3,4,5"),
("1) y=2;2(x+y)=6;w=0,5;z=3/2","1,2,3/2,1/2"),
("x1=1;x2=2;x3=3;x1=2","Sin solución"),
("x1=1;x2=2;x3=3;x1=1","Infinitas soluciones")};
foreach(var (texto,esperado) in casos)
for(int i=0;i<Motor.Metodos.Length;i++){
var m=new Motor(Sistema.Leer(texto));m.Resolver(i);
if(m.Solucion!=null?string.Join(",",m.Solucion)!=esperado:!m.Resultado.StartsWith(esperado))throw new Exception(m.Resultado);
}
Console.WriteLine("50 verificaciones correctas");
