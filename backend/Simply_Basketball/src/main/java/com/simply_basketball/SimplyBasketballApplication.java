package com.simply_basketball;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@MapperScan("com.simply_basketball.mapper")
public class SimplyBasketballApplication {

	public static void main(String[] args) {
		SpringApplication.run(SimplyBasketballApplication.class, args);
	}

}
