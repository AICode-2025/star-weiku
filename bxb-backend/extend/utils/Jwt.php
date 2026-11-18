<?php

namespace utils;

use Lcobucci\JWT\Builder;
use Lcobucci\JWT\Parser;
use Lcobucci\JWT\Signer\Hmac\Sha256;
use Lcobucci\JWT\ValidationData;

/**
 * JWT 工具（与前端契约一致：claim 含 uid）
 * 兼容 lcobucci/jwt 3.3.x
 */
class Jwt
{
    private static $instance = null;

    private $token;
    private $decodeToken;
    private $iss;
    private $aud;
    private $uid;
    private $secrect;
    private $expTime;
    private $appId;
    private $appCode;
    private $tenantId;

    public static function getInstance()
    {
        if (is_null(self::$instance)) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    private function __construct()
    {
    }

    public function getToken()
    {
        return (string) $this->token;
    }

    public function setToken($token)
    {
        $this->token = $token;
        return $this;
    }

    public function setUid($uid)
    {
        $this->uid = $uid;
        return $this;
    }

    public function getUid()
    {
        return $this->uid;
    }

    public function setExpTime($expTime)
    {
        $this->expTime = $expTime;
        return $this;
    }

    public function setAppId($appId)
    {
        $this->appId = (int) $appId;
        return $this;
    }

    public function setAppCode($appCode)
    {
        $this->appCode = (string) $appCode;
        return $this;
    }

    public function setTenantId($tenantId)
    {
        $this->tenantId = (int) $tenantId;
        return $this;
    }

    public function setIss($iss)
    {
        $this->iss = $iss;
        return $this;
    }

    public function setAud($aud)
    {
        $this->aud = $aud;
        return $this;
    }

    public function setSecrect($secrect)
    {
        $this->secrect = $secrect;
        return $this;
    }

    public function encode()
    {
        $time = time();
        $this->token = (new Builder())
            ->setHeader('alg', 'HS256')
            ->setIssuer($this->iss)
            ->setAudience($this->aud)
            ->setIssuedAt($time)
            ->setExpiration($time + $this->expTime)
            ->set('uid', $this->uid)
            ->set('app_id', $this->appId ?: 1)
            ->set('app_code', $this->appCode ?: 'kb')
            ->set('tenant_id', $this->tenantId ?: 1)
            ->sign(new Sha256(), $this->secrect)
            ->getToken();

        return $this;
    }

    public function decode()
    {
        try {
            $this->decodeToken = (new Parser())->parse((string) $this->token);
            $this->uid = $this->decodeToken->getClaim('uid');
            return $this->decodeToken;
        } catch (\Exception $e) {
            throw new \Exception($e->getMessage());
        }
    }

    public function validate()
    {
        $data = new ValidationData();
        $data->setIssuer($this->iss);
        $data->setAudience($this->aud);
        $data->setId($this->uid);

        return $this->decode()->validate($data);
    }

    public function verify()
    {
        return $this->decode()->verify(new Sha256(), $this->secrect);
    }
}
