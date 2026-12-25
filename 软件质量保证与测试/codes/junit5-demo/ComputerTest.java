package test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.Test;

public class ComputerTest {

    @Test
    public void testAddPositive() {
        Computer comp = new Computer(10, 5);
        assertEquals(15, comp.add());
    }

    @Test
    public void testAddNegativeAndZero() {
        Computer comp = new Computer(-6, 0);
        assertEquals(-6, comp.add());
    }

    @Test
    public void testMinusNormal() {
        Computer comp = new Computer(10, 4);
        assertEquals(6, comp.minus());
    }

    @Test
    public void testMinusNegativeResult() {
        Computer comp = new Computer(3, 8);
        assertEquals(-5, comp.minus());
    }

    @Test
    public void testMultiplyNormal() {
        Computer comp = new Computer(6, 7);
        assertEquals(42, comp.multiply());
    }

    @Test
    public void testMultiplyByZero() {
        Computer comp = new Computer(9, 0);
        assertEquals(0, comp.multiply());
    }

    @Test
    public void testDivideNormal() {
        Computer comp = new Computer(20, 4);
        assertEquals(5, comp.divide());
    }

    @Test
    public void testDivideIntegerTruncation() {
        Computer comp = new Computer(7, 2);
        assertEquals(3, comp.divide());
    }

    @Test
    public void testDivideByZero() {
        Computer comp = new Computer(10, 0);
        assertEquals(0, comp.divide());
    }
}
