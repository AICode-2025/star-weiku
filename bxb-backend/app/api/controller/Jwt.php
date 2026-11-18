<?php
/**
 * ============================================================================
 * * COPYRIGHT 2016-2019 xhadmin.com , and all rights reserved.
 * * WEBSITE: http://www.xhadmin.com;
 * ----------------------------------------------------------------------------
 * This is not a free software!You have not used for commercial purposes in the
 * premise of the program code to modify and use; and publication does not allow
 * any form of code for any purpose.
 * ============================================================================
 * Author: 寒塘冷月 QQ：274363574
 */

namespace app\api\controller;

use Firebase\JWT\JWT as FirebaseJWT;
use Firebase\JWT\Key;
use utils\JwtPayload;

class Jwt{
	
	
	private static $instance = null;
	
	private $token;
	private $decodeToken;
	private $iss;  //发送数据端
	private $aud;	  //数据接收
	private $uid; //用户UID
	private $secrect;
	private $expTime;
	
	
	public static function getInstance(){
		if(is_null(self::$instance)){
			self::$instance = new self();
		}
		return self::$instance;
	}
	
	private function __construct(){
		
	}
	
	public function getToken(){
		return (string)$this->token;
	}
	
	public function setToken($token){
		$this->token = $token;
		return $this;
	}
	
	public function setUid($uid){
		$this->uid = $uid;
		return $this;
	}	
	
	public function getUid(){
		return $this->uid;
	}
	
	public function setExpTime($expTime){
		$this->expTime = $expTime;
		return $this;		
	}	
	
	public function setIss($iss){
		$this->iss = $iss;
		return $this;
	}
	
	public function setAud($aud){
		$this->aud = $aud;
		return $this;
	}
	
	public function setSecrect($secrect){
		$this->secrect = $secrect;
		return $this;
	}
	
	public function encode(){
		$time = time();
		$payload = [
			'iss' => $this->iss,
			'aud' => $this->aud,
			'iat' => $time,
			'exp' => $time + $this->expTime,
			'uid' => $this->uid,
		];
		$this->token = FirebaseJWT::encode($payload, $this->secrect, 'HS256');
		
		return $this;
	}
	
	
	public function decode(){
		
		try{
			$payload = FirebaseJWT::decode((string) $this->token, new Key($this->secrect, 'HS256'));
			$this->decodeToken = new JwtPayload($payload);
			$this->uid = $this->decodeToken->getClaim('uid');
			return $this->decodeToken;
		}catch (\Exception $e){
			throw new \Exception($e->getMessage());
		}
		
	}
		
	public function validate(){
		try{
			$decoded = $this->decode();
		}catch (\Exception $e){
			return false;
		}

		if(!empty($this->iss) && $decoded->getClaim('iss') !== $this->iss){
			return false;
		}
		if(!empty($this->aud) && $decoded->getClaim('aud') !== $this->aud){
			return false;
		}

		return true;
	}
	
	
	public function verify(){
		try{
			$this->decode();
			return true;
		}catch (\Exception $e){
			return false;
		}
	}

}
